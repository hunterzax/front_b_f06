import {useEffect, useState} from 'react'
import {convertTimeStringToDate, cutUploadFileName, formatFormDate, formatNumberSixDecimalNoComma, resolveMenuPermission} from '@/utils/generalFormatter'
import dayjs from 'dayjs'
import {SubmitHandler, useFieldArray, useForm} from 'react-hook-form'
import ModalConfirmSave from '@/components/other/modalConfirmSave'
import {Button, Checkbox, ListItemText, MenuItem, Select, TextField, Typography} from '@mui/material'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'
import DatePickaFormThai from '@/components/library/dateRang/dateSelectFormThai'
import {getService, putService, uploadFileService} from '@/utils/postService'
import SelectFormProps from '@/components/other/selectProps'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import getUserValue from '@/utils/getuserValue'
import TimePickaForm from '@/components/library/dateRang/timePickerForm'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import TableDocument7 from '../tableDocument7'
import ModeEditOutlinedIcon from '@mui/icons-material/ModeEditOutlined'
import ModalAction from './modalEditDoc7'
import Doc7ExtraGasFieldArray from './Doc7ExtraGasFieldArray'
import {assembleDoc7CreateGasShipper, assembleDoc7TsoEditGasShipper, buildGasShipperRowsForCreate, buildGasShipperRowsForTsoEdit, doc7ExtraFormRowsToLegacyInputs, emptyDoc7ExtraBlock, type Doc7LegacyBlockInput, type Doc7ExtraBlockFormValue} from '../../lib/doc7GasShipper'
import {PdfDoc7} from '@/components/other/pdf_event/docEvent'
import {InputSearch} from '@/components/other/SearchForm'
import FlowRateAdjustmentTemplateInput from '@/components/other/event/flowRateAdjustmentTemplateInput'

type FormExampleProps = {
  modeTemplate?: Boolean
  dataTemplate?: any
  data?: Partial<any>
  mode?: any
  userDT?: any
  refDoc7?: any
  shipperData?: any
  ofoTypeData?: any
  emailGroupForEventData?: any
  dataNomPointForDoc7?: any
  refDocData?: any
  setIsOpenDocument?: any
  dataOpenDocument?: any
  modeOpenDocument?: any
  maiHedDocJedLasted?: any
  onSubmit: SubmitHandler<any>
}

const inputClass = 'text-[14px] block md:w-full p-2 ps-5 focus:!ps-5 hover:!ps-5 pe-10 h-[44px] rounded-lg border-[1px] bg-white border-[#DFE4EA] outline-none bg-opacity-100 focus:border-[#00ADEF]'
const labelClass = 'block mb-2 text-[14px] text-[#464255] font-semibold'
const textErrorClass = 'text-red-500 text-[14px] '
const selectboxClass = 'flex w-full h-[44px] p-1 ps-1 pe-2 !rounded-lg text-gray-900 block outline-none'

const FormDocument7: React.FC<FormExampleProps> = ({modeTemplate, dataTemplate, mode, data, onSubmit, setIsOpenDocument, dataOpenDocument, modeOpenDocument, userDT, shipperData, emailGroupForEventData, dataNomPointForDoc7, refDocData, refDoc7, maiHedDocJedLasted}) => {
  const [dataPDFItem, setdataPDFItem] = useState<any>(null)
  const ofoTypeData = [
    // fix ไว้ mode template จะได้ไม่ต้องดึง api
    {
      id: 1,
      name: 'Operation Flow Order',
      name_en: 'Operation Flow Order',
      color: null
    },
    {
      id: 2,
      name: 'Instructed Flow Order',
      name_en: 'Instructed Flow Order',
      color: null
    }
  ]
  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    getValues,
    formState: {errors},
    watch
  } = useForm<any>({defaultValues: data})
  const {fields: doc7ExtraFields, append: appendDoc7Extra, remove: removeDoc7Extra, replace: replaceDoc7Extra} = useFieldArray({control, name: 'doc7_extra_blocks'})
  const [dataRefDoc7, setDataRefDoc7] = useState<any>([]) // ของคุ้นเคย
  const {onChange, ...restEmail} = register('email') // register email

  const isLocked = mode === 'view' || userDT?.account_manage?.[0]?.user_type_id === 3 || userDT?.account_manage?.[0]?.user_type_id === 4

  const textFieldSx = {
    '.MuiOutlinedInput-root': {
      borderRadius: '8px',
      fontSize: '14px',
      color: '#464255 !important' // Disabled text color
    },
    '.MuiOutlinedInput-notchedOutline': {
      borderColor: errors.remark && !watch('remark') ? '#FF0000' : '#DFE4EA'
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: errors.remark && !watch('remark') ? '#FF0000' : '#DFE4EA !important'
    },
    '&.Mui-focused .MuiOutlinedI nput-notchedOutline': {
      borderColor: '#00ADEF'
    },
    '&.MuiInputBase-input::placeholder': {
      color: '#9CA3AF', // Placeholder color
      fontSize: '14px' // Placeholder font size
    },
    '& .Mui-disabled': {
      color: '#464255 !important' // Disabled text color
    },
    '& .MuiOutlinedInput-input::placeholder': {
      fontSize: '14px'
    },
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#00ADEF !important', // 👈 force black border on focus
      borderWidth: '1px' // 👈 Force border 1px on focus
    }
  }

  const selectSx = {
    '.MuiOutlinedInput-notchedOutline': {
      borderColor: '#DFE4EA' // Change the border color here
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#d2d4d8'
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#d2d4d8'
    },
    '&.Mui-disabled .MuiSelect-select': {
      opacity: 1, // ยกเลิกความจางของ MUI
      color: '#464255 !important', // สีที่คุณต้องการ
      WebkitTextFillColor: '#464255 !important'
    }
  }

  const [headerFormText, setHeaderFormText] = useState('')
  const [documentId, setDocumentId] = useState('') // ID ของ Document 2

  const modeDraft = dataOpenDocument?.event_doc_status_id === 1 ? true : false
  const isReadOnly = modeTemplate ? mode === 'view' : modeDraft ? false : mode === 'view' || mode == 'edit'
  const isShipper = modeDraft ? false : userDT?.account_manage?.[0]?.user_type_id === 3 || userDT?.account_manage?.[0]?.user_type_id === 4 ? true : false
  const userPermission = resolveMenuPermission('OFO/IF', userDT)

  const [dataTable, setDataTable] = useState<any>([])

  //#region SAVEBTN
  const [trickerEdit, settrickerEdit] = useState<boolean>(mode == 'edit' ? true : false)

  const [defaultEmailGroupRender, setDefaultEmailGroupRender] = useState<any[]>([]) // EMAIL GROUP สำหรับ mode edit ที่ไม่ให้ลบของเก่า
  const [defaultEmailGrouId, setDefaultEmailGrouId] = useState<any[]>([]) // EMAIL GROUP สำหรับ mode edit ที่ไม่ให้ลบของเก่า

  const [defaultCcEmailRender, setDefaultCcEmailRender] = useState<any[]>([]) // CC EMAIL สำหรับ mode edit ที่ไม่ให้ลบของเก่า

  const inputPropsTextField = {
    style: {
      color: isReadOnly ? '#464255' : 'inherit'
    },
    disableUnderline: true
  }

  {
    /* Confirm Save */
  }
  const [modaConfirmSave, setModaConfirmSave] = useState<any>(false)
  const [dataSubmit, setDataSubmit] = useState<any>()

  // #region สำหรับตอน SET RESET
  const setDataForEachChudTee = ({index, eventDocGasShipperOfo, isGenerate}: {index: number; eventDocGasShipperOfo: any; isGenerate: boolean}) => {
    const commandIndex = index + 1
    const groupIds = eventDocGasShipperOfo?.event_doc_gas_shipper_ofo_match?.map((item: any) => item?.event_document_ofo?.group_id) ?? []
    const ir = eventDocGasShipperOfo?.ir ?? ''
    const io = eventDocGasShipperOfo?.io ?? ''
    const area = eventDocGasShipperOfo?.area_id ?? ''
    const nom_point = eventDocGasShipperOfo?.nom_point ?? ''
    const nom_value_mmscfh = eventDocGasShipperOfo?.nom_value_mmscfh ?? ''
    const gas_command = eventDocGasShipperOfo?.gas_command ?? ''
    const gas_more = eventDocGasShipperOfo?.gas_more ?? ''

    const entry_exit_id = io == 3 || io === '3' ? 1 : 2
    const areaOptions = (dataNomPointForDoc7 ?? []).filter((it: any) => it.entry_exit_id == entry_exit_id)
    const areaObj = areaOptions.find((a: any) => a.id == area)
    let nomObj = (areaObj?.nom ?? []).find((n: any) => n.id == nom_point)
    if (!nomObj) {
      nomObj = (areaObj?.nom ?? []).find((n: any) => n.nomination_point == eventDocGasShipperOfo?.nomination_point?.nomination_point)
    }
    const shipperList = nomObj?.shipper ?? []
    const defaultShipperIds = isShipper ? [userDT?.account_manage?.[0]?.group_id] : shipperList.filter((s: any) => groupIds?.includes(s.id)).map((s: any) => s.id)

    const persistedFileUrl = eventDocGasShipperOfo?.event_doc_gas_shipper_ofo_file?.length > 0 ? (eventDocGasShipperOfo?.event_doc_gas_shipper_ofo_file?.[0]?.url ?? '') : ''
    const persistedFileName = persistedFileUrl ? cutUploadFileName(persistedFileUrl) : 'Maximum File 10 MB'

    const base = `doc7_extra_blocks.${index}` as const
    setValue(`shipper_id_${commandIndex}`, null) // ตอนเปลี่ยน nom ให้เคลียร์ shipper
    setValue(`doc_7_perm_lod_${commandIndex}`, ir)
    setValue(`doc_7_jud_soong_kaw_ook_${commandIndex}`, io)
    setValue(`doc_7_area_${commandIndex}`, area ?? '') // เดา
    setValue(`doc_7_nom_point_${commandIndex}`, nomObj?.id ?? nom_point ?? '')
    setValue(`doc_7_nom_value_${commandIndex}`, nom_value_mmscfh)
    setValue(`doc_7_gas_command_${commandIndex}`, gas_command)
    setValue(`doc_7_gas_more_${commandIndex}`, gas_more)

    setValue(`${base}.area` as any, area ?? '')
    setValue(`${base}.nom_point` as any, nomObj?.id ?? nom_point ?? '')
    setValue(`${base}.ir` as any, ir)
    setValue(`${base}.io` as any, io)
    setValue(`${base}.nom_value_mmscfh` as any, nom_value_mmscfh)
    setValue(`${base}.gas_command` as any, gas_command)
    setValue(`${base}.gas_more` as any, gas_more)
    if (modeDraft) {
      setValue(`${base}.shipper` as any, defaultShipperIds)
      setValue(`${base}.defaultShipperIds` as any, [])
      setValue(`${base}.shipperIdValue` as any, defaultShipperIds)
    } else {
      setValue(`${base}.shipper` as any, [])
      setValue(`${base}.defaultShipperIds` as any, defaultShipperIds)
      setValue(`${base}.shipperIdValue` as any, null)
    }
    setValue(`${base}.fileUrl` as any, persistedFileUrl)
    setValue(`${base}.fileName` as any, eventDocGasShipperOfo.event_doc_gas_shipper_ofo_file?.length > 0 ? cutUploadFileName(eventDocGasShipperOfo.event_doc_gas_shipper_ofo_file[0]?.url) : '')

    return {
      ir,
      io,
      area,
      nom_point: nomObj?.id ?? nom_point,
      nom_value_mmscfh,
      gas_command,
      gas_more,
      shipper: modeDraft ? defaultShipperIds : [],
      defaultShipperIds: modeDraft ? [] : defaultShipperIds,
      shipperIdValue: modeDraft ? defaultShipperIds : null,
      fileUrl: persistedFileUrl,
      persistedFileUrl,
      fileName: persistedFileName,
      serverId: isGenerate ? null : (eventDocGasShipperOfo?.id ?? null)
    } as Doc7ExtraBlockFormValue
  }

  const setDataChudTee = () => {
    let blocks: Doc7ExtraBlockFormValue[] = []
    const isGenerate = dataOpenDocument.event_doc_status_id == 6
    if (isShipper) {
      blocks = (dataOpenDocument?.event_doc_gas_shipper_ofo_match ?? [])
        .filter((eventDocGasShipperOfoMatch: any) => eventDocGasShipperOfoMatch.event_document_ofo.group_id == userDT?.account_manage?.[0]?.group_id)
        .map((eventDocGasShipperOfoMatch: any, index: number) => {
          const eventDocGasShipperOfo = eventDocGasShipperOfoMatch?.event_doc_gas_shipper_ofo
          return setDataForEachChudTee({index, eventDocGasShipperOfo, isGenerate})
        })
    } else {
      blocks = (dataOpenDocument?.event_doc_gas_shipper_ofo ?? []).map((eventDocGasShipperOfo: any, index: number) => {
        return setDataForEachChudTee({index, eventDocGasShipperOfo, isGenerate})
      })
    }
    replaceDoc7Extra(blocks.length > 0 ? blocks : [emptyDoc7ExtraBlock()])
  }

  const [eventTemplateSelect, setEventTemplateSelect] = useState<any[]>([])
  const [usedEventTemplateSelect, setUsedEventTemplateSelect] = useState<any>(null)
  const [refEventTemplateId, setRefEventTemplateId] = useState(null) // ref template id ใน event doc

  const eventTemplateDoc = async () => {
    const response = await getService(`/master/event-template/doc/7`)
    setEventTemplateSelect(response || [])
  }
  const selectTemplate = (e: any) => {
    setUsedEventTemplateSelect(e?.target?.value)
    const find: any = (eventTemplateSelect || []).find((f: any) => String(f.id) === e?.target?.value)
    if (find && find.template_data) {
      setRefEventTemplateId(find.id)

      setValue('longdo_dict', find.template_data.longdo_dict)
      if(!(modeTemplate ? mode === 'view' : mode === 'view' || mode == 'edit')){
      setValue('event_doc_ofo_type_id', find.template_data.event_doc_ofo_type_id)

      }
      setValue('event_doc_ofo_gas_tranmiss_id', find.template_data.event_doc_ofo_gas_tranmiss_id)
      setValue('event_doc_ofo_gas_tranmiss_other', find.template_data.event_doc_ofo_gas_tranmiss_other)
      
      setValue('doc_7_input_date_time_of_the_incident', find.template_data.doc_7_input_date_time_of_the_incident) // วัน/เวลาที่เกิดเหตุ
      setValue('doc_7_input_detail_incident', find.template_data?.doc_7_input_detail_incident) // รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

      setValue('doc_7_input_time_event_start_date', find.template_data.doc_7_input_time_event_start_date) // //วันที่เริ่มดำเนินการ เริ่ม วัน
      setValue('doc_7_input_time_event_start_time', find.template_data.doc_7_input_time_event_start_time ? convertTimeStringToDate(find.template_data.doc_7_input_time_event_start_time) : null) // วันที่เริ่มดำเนินการ เริ่ม เวลา

      setValue('doc_7_input_note', find.template_data.doc_7_input_note) // หมายเหตุ


      setValue('doc_7_input_ref_1_id', find.template_data.doc_7_input_ref_1_id) // checkbox 1
      setValue('doc_7_input_ref_2_id', find.template_data.doc_7_input_ref_2_id) // checkbox 2
      if(find.template_data.doc_7_input_ref_1_text){
        setTextAngIng1(find.template_data.doc_7_input_ref_1_text)
        setValue('doc_7_input_ref_1_text', find.template_data.doc_7_input_ref_1_text)
      }
      else{
        const text = (dataRefDoc7 || refDoc7)?.[0]?.text
        setTextAngIng1(text)
        setValue('doc_7_input_ref_1_text', text)
      }
      if(find.template_data.doc_7_input_ref_2_text){
        setTextAngIng2(find.template_data.doc_7_input_ref_2_text)
        setValue('doc_7_input_ref_2_text', find.template_data.doc_7_input_ref_2_text)
      }
      else{
        const text = (dataRefDoc7 || refDoc7)?.[1]?.text
        setTextAngIng2(text)
        setValue('doc_7_input_ref_2_text', text)
      }

      if(find.event_template_history && find.event_template_history.length > 0){
        const latestEventTemplateHistoryId = find.event_template_history.reduce((acc: number, item: any) => {
          if(item.id && item.id > acc){
            return item.id
          }
          return acc
        }, -1)
        if(latestEventTemplateHistoryId >= 0){
          setValue('doc_7_template_history_id', latestEventTemplateHistoryId)
        }
      }
    } else {
      setRefEventTemplateId(null)
    }
  }

  // #region set data on load
  useEffect(() => {
    let text_header: any = 'สร้างเอกสารคำสั่งเพิ่ม/ลดปริมาณก๊าซ (Doc 7)'
    switch (modeOpenDocument) {
      case 'view':
        text_header = 'ดูเอกสารคำสั่งเพิ่ม/ลดปริมาณก๊าซ (Doc 7)'
        break
      case 'edit':
        text_header = 'แก้ไขเอกสารคำสั่งเพิ่ม/ลดปริมาณก๊าซ (Doc 7)'
        break
    }

    setHeaderFormText(text_header)

    if (modeTemplate) {
      if (modeOpenDocument == 'edit' || modeOpenDocument == 'view') {
        setValue('template_name', dataTemplate?.template_name)

        setValue('longdo_dict', dataTemplate?.longdo_dict)

        setValue('event_doc_ofo_type_id', dataTemplate?.event_doc_ofo_type_id)

        setValue('event_doc_ofo_gas_tranmiss_id', dataTemplate?.event_doc_ofo_gas_tranmiss_id)
        setValue('event_doc_ofo_gas_tranmiss_other', dataTemplate?.event_doc_ofo_gas_tranmiss_other)

        setValue('doc_7_input_date_time_of_the_incident', dataTemplate?.doc_7_input_date_time_of_the_incident) // วัน/เวลาที่เกิดเหตุ
        setValue('doc_7_input_detail_incident', dataTemplate?.doc_7_input_detail_incident) // รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

        setValue('doc_7_input_time_event_start_date', dataTemplate?.doc_7_input_time_event_start_date) // //วันที่เริ่มดำเนินการ เริ่ม วัน
        setValue('doc_7_input_time_event_start_time', dataTemplate?.doc_7_input_time_event_start_time ? convertTimeStringToDate(dataTemplate?.doc_7_input_time_event_start_time) : null) // วันที่เริ่มดำเนินการ เริ่ม เวลา

        setValue('doc_7_input_note', dataTemplate?.doc_7_input_note) // หมายเหตุ
        setValue('doc_7_value_template_string', dataTemplate?.doc_7_value_template_string) // doc7 template string ปริมาณการสั่งการ
      }
    } else {
      setDocumentId(dataOpenDocument?.id)

      if (modeOpenDocument == 'edit' || modeOpenDocument == 'view') {
        if(dataOpenDocument?.doc_7_template_history?.event_template_id){
          setUsedEventTemplateSelect(`${dataOpenDocument.doc_7_template_history.event_template_id}`)
        }
        setValue('ref_document', dataOpenDocument?.event_runnumber_emer_id)
        setValue('event_date', dataOpenDocument?.event_date)
        setValue('longdo_dict', dataOpenDocument?.longdo_dict)
        setValue('event_doc_ofo_type_id', dataOpenDocument?.event_runnumber_ofo?.event_doc_ofo_type_id)
        setDataChudTee()

        // set email group กลับที่เดิม
        const emailGroupForEventIds = dataOpenDocument?.event_document_ofo_email_group_for_event?.map((item: any) => item.edit_email_group_for_event_id)
        const filter_email_group_for_event = emailGroupForEventData?.filter((item: any) => emailGroupForEventIds?.includes(item?.id))
        const defaultEmailGroupIds = filter_email_group_for_event?.map((s: any) => s.id) // เอา id

        // set CC email กลับที่เดิม
        const ccEmail = dataOpenDocument?.event_document_ofo_cc_email?.map((item: any) => item.email)

        if (modeDraft) {
          setSelectedEmailGroupRender(filter_email_group_for_event)
          setSelectedEmailGroup(defaultEmailGroupIds)

          setValue('email_arr', ccEmail)
          setEmailGroup(ccEmail)
          eventTemplateDoc()
        } else {
          setDefaultEmailGroupRender(filter_email_group_for_event) // ลบไม่ได้
          setDefaultEmailGrouId(defaultEmailGroupIds) // ลบไม่ได้

          setDefaultCcEmailRender(ccEmail) // ลบไม่ได้
        }

        // ข้อมูลในตารางข้างล่าง
        setDataTable(dataOpenDocument?.event_runnumber_ofo?.event_document_ofo)

        // SET ข้อมูลลงฟอร์มนะ
        setValue('event_doc_ofo_gas_tranmiss_id', dataOpenDocument?.event_runnumber_ofo?.event_doc_ofo_gas_tranmiss_id)
        setValue('event_doc_ofo_gas_tranmiss_other', dataOpenDocument?.event_runnumber_ofo?.event_doc_ofo_gas_tranmiss_other)

        setValue('doc_7_input_ref_1_id', dataOpenDocument?.doc_7_input_ref_1_id) // checkbox 1
        setValue('doc_7_input_ref_2_id', dataOpenDocument?.doc_7_input_ref_2_id) // checkbox 2
        setValue('doc_7_input_date_time_of_the_incident', dataOpenDocument?.doc_7_input_date_time_of_the_incident) // วัน/เวลาที่เกิดเหตุ
        setValue('doc_7_input_detail_incident', dataOpenDocument?.doc_7_input_detail_incident) // รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

        setValue('doc_7_input_time_event_start_date', dataOpenDocument?.doc_7_input_time_event_start_date) // //วันที่เริ่มดำเนินการ เริ่ม วัน
        setValue('doc_7_input_time_event_start_time', dataOpenDocument?.doc_7_input_time_event_start_time ? convertTimeStringToDate(dataOpenDocument?.doc_7_input_time_event_start_time) : null) // วันที่เริ่มดำเนินการ เริ่ม เวลา
        setValue('doc_7_input_time_event_end_date', dataOpenDocument?.doc_7_input_time_event_end_date) // วันที่เริ่มดำเนินการ ถึง วัน
        setValue('doc_7_input_time_event_end_time', dataOpenDocument?.doc_7_input_time_event_end_time ? convertTimeStringToDate(dataOpenDocument?.doc_7_input_time_event_end_time) : null) // วันที่เริ่มดำเนินการ เริ่ม เวลา

        setValue('doc_7_input_note', dataOpenDocument?.doc_7_input_note) // หมายเหตุ

        setValue('doc_7_input_note_shipper', dataOpenDocument?.doc_7_input_note_shipper) // หมายเหตุ
      } else {
        setValue('doc_7_input_note', maiHedDocJedLasted) // หมายเหตุ

        setValue('event_doc_ofo_gas_tranmiss_id', '1') // hotfix
        eventTemplateDoc()
      }
    }
  }, [mode, dataOpenDocument, dataNomPointForDoc7, shipperData, emailGroupForEventData])

  // #region handle Confirm Save
  const validateData = (data?: any) => {
    let validateList: string[] = []

    if (!modeTemplate && mode != 'create' && isShipper) {
      if (!documentId) {
        validateList.push('กรุณาระบุ เอกสาร')
      }
    } else {
      if (!watch('event_doc_ofo_type_id')) {
        validateList.push('กรุณาระบุ ประเภท')
      }

      if (!modeTemplate && !watch('event_date')) {
        validateList.push('กรุณาระบุ วันที่ออกเอกสาร')
      }

      if (!modeTemplate && !watch('doc_7_input_detail_incident')) {
        validateList.push('กรุณาระบุ รายละเอียดเหตุการณ์ความไม่สมดุล หรือเหตุการณ์เพื่อควบคุมคุณภาพก๊าซที่ต้องสั่งการอย่างจำเป็นเร่งด่วนเพื่อปกป้องหรือระงับความเสียหายหรืออันตรายที่อาจเกิดขึ้นกับระบบส่งก๊าซ และรายละเอียดการสั่งการ')
      }

      const extraLegacyBlocks = doc7ExtraFormRowsToLegacyInputs(getValues('doc7_extra_blocks') ?? [])
      !modeTemplate &&
        extraLegacyBlocks.some((legacyCommandItem, index) => {
          const commandIndex = index + 1

          if (!legacyCommandItem?.permLod) {
            validateList.push(`กรุณาระบุ เพิ่ม/ลด ในการสั่งการที่ ${commandIndex}`)
          }

          if (!legacyCommandItem?.io) {
            validateList.push(`กรุณาระบุ จุดส่งเข้า/จุดส่งออก ในการสั่งการที่ ${commandIndex}`)
          }

          if (!legacyCommandItem?.area) {
            validateList.push(`กรุณาระบุ Area ในการสั่งการที่ ${commandIndex}`)
          }

          if (!legacyCommandItem?.nomPoint) {
            validateList.push(`กรุณาระบุ ปริมาณก๊าซที่ ในการสั่งการที่ ${commandIndex}`)
          }

          if ((!legacyCommandItem?.defaultShipperIds || legacyCommandItem?.defaultShipperIds?.length == 0) && (!legacyCommandItem?.selectedShipperIds || legacyCommandItem?.selectedShipperIds?.length == 0)) {
            validateList.push(`กรุณาระบุ Shipper ในการสั่งการที่ ${commandIndex}`)
          }
        })
    }

    return validateList
  }

  {
    /* Confirm Save */
  }
  const handleSaveConfirm = async (data?: any, event?: any) => {
    const isSaveDraft = event?.nativeEvent?.submitter?.name === 'save-draft'
    if (modeTemplate) {
      if (mode == 'create') {
        setDataSubmit({
          template_name: data?.template_name,
          longdo_dict: data?.longdo_dict, //สำเนา

          doc_7_input_date_time_of_the_incident: watch('doc_7_input_date_time_of_the_incident'), //วัน/เวลาที่เกิดเหตุ
          doc_7_input_detail_incident: watch('doc_7_input_detail_incident'), //รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

          doc_7_input_time_event_start_date: watch('doc_7_input_time_event_start_date') ? watch('doc_7_input_time_event_start_date') : null, //วันที่เริ่มดำเนินการ เริ่ม วัน
          doc_7_input_time_event_start_time: watch('doc_7_input_time_event_start_time') ? dayjs(watch('doc_7_input_time_event_start_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ เริ่ม เวลา
          doc_7_input_note: watch('doc_7_input_note'), //หมายเหตุ
          doc_7_input_ref_1_id: watch('doc_7_input_ref_1_id') ? 1 : null, // อ้างอิง อันแรก ติ้กใส่ 1 ไม่ติ๊ก null
          doc_7_input_ref_2_id: watch('doc_7_input_ref_2_id') ? 2 : null, // อ้างอิง อันแรก ติ้กใส่ 2 ไม่ติ๊ก null
          doc_7_input_ref_1_text: textAngIng1,
          doc_7_input_ref_2_text: textAngIng2,
          doc_7_value_template_string: data?.doc_7_value_template_string,

          event_doc_ofo_type_id: watch('event_doc_ofo_type_id'), //ประเภท
          event_doc_ofo_gas_tranmiss_id: watch('event_doc_ofo_gas_tranmiss_id') ? parseInt(watch('event_doc_ofo_gas_tranmiss_id')) : null, //ระบบส่งก๊าซ
          event_doc_ofo_gas_tranmiss_other: watch('event_doc_ofo_gas_tranmiss_other') ? watch('event_doc_ofo_gas_tranmiss_other') : null // event_doc_ofo_gas_tranmiss_other 4 ใส่ด้วย
        })
        setModaConfirmSave(true)
      } else {
        setDataSubmit({
          template_name: data?.template_name,
          longdo_dict: data?.longdo_dict, //สำเนา

          doc_7_input_date_time_of_the_incident: watch('doc_7_input_date_time_of_the_incident'), //วัน/เวลาที่เกิดเหตุ
          doc_7_input_detail_incident: watch('doc_7_input_detail_incident'), //รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

          doc_7_input_time_event_start_date: watch('doc_7_input_time_event_start_date') ? watch('doc_7_input_time_event_start_date') : null, //วันที่เริ่มดำเนินการ เริ่ม วัน
          doc_7_input_time_event_start_time: watch('doc_7_input_time_event_start_time') ? dayjs(watch('doc_7_input_time_event_start_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ เริ่ม เวลา
          doc_7_input_note: watch('doc_7_input_note'), //หมายเหตุ
          doc_7_input_ref_1_id: watch('doc_7_input_ref_1_id') ? 1 : null, // อ้างอิง อันแรก ติ้กใส่ 1 ไม่ติ๊ก null
          doc_7_input_ref_2_id: watch('doc_7_input_ref_2_id') ? 2 : null, // อ้างอิง อันแรก ติ้กใส่ 2 ไม่ติ๊ก null
          doc_7_input_ref_1_text: textAngIng1,
          doc_7_input_ref_2_text: textAngIng2,
          doc_7_value_template_string: data?.doc_7_value_template_string,

          event_doc_ofo_type_id: watch('event_doc_ofo_type_id'), //ประเภท
          event_doc_ofo_gas_tranmiss_id: watch('event_doc_ofo_gas_tranmiss_id') ? parseInt(watch('event_doc_ofo_gas_tranmiss_id')) : null, //ระบบส่งก๊าซ
          event_doc_ofo_gas_tranmiss_other: watch('event_doc_ofo_gas_tranmiss_other') ? watch('event_doc_ofo_gas_tranmiss_other') : null // event_doc_ofo_gas_tranmiss_other 4 ใส่ด้วย
        })
        setModaConfirmSave(true)
      }
    } else {
      if (mode == 'create') {
        const extraLegacyBlocks = doc7ExtraFormRowsToLegacyInputs(getValues('doc7_extra_blocks') ?? [])
        const extraGasShippers = buildGasShipperRowsForCreate(extraLegacyBlocks)

        const payload_tso_create = {
          generate: false, // true gen , false default
          id_runnumber: null, // ใส่มาตอน edit version
          id_documents: null, // ตอนสร้าง null | ถ้าใส่ id_runnumber ใส่มาด้วย | ตอน edit version ส่งมาด้วย | (ถ้าตอน status generate ส่ง id มาด้วย )

          longdo_dict: watch('longdo_dict'), //สำเนา
          event_date: dayjs(watch('event_date')).format('YYYY-MM-DD'), // วันที่ออกเอกสาร

          doc_7_input_date_time_of_the_incident: watch('doc_7_input_date_time_of_the_incident'), //วัน/เวลาที่เกิดเหตุ
          doc_7_input_detail_incident: watch('doc_7_input_detail_incident'), //รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

          doc_7_input_time_event_start_date: watch('doc_7_input_time_event_start_date') ? watch('doc_7_input_time_event_start_date') : null, //วันที่เริ่มดำเนินการ เริ่ม วัน
          doc_7_input_time_event_start_time: watch('doc_7_input_time_event_start_time') ? dayjs(watch('doc_7_input_time_event_start_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ เริ่ม เวลา
          doc_7_input_time_event_end_date: watch('doc_7_input_time_event_end_date') ? watch('doc_7_input_time_event_end_date') : null, //วันที่เริ่มดำเนินการ ถึง วัน
          doc_7_input_time_event_end_time: watch('doc_7_input_time_event_end_time') ? dayjs(watch('doc_7_input_time_event_end_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ ถึง เวลา
          doc_7_input_note: watch('doc_7_input_note'), //หมายเหตุ

          doc_7_input_ref_1_id: watch('doc_7_input_ref_1_id') ? 1 : null, // อ้างอิง อันแรก ติ้กใส่ 1 ไม่ติ๊ก null
          doc_7_input_ref_2_id: watch('doc_7_input_ref_2_id') ? 2 : null, // อ้างอิง อันแรก ติ้กใส่ 2 ไม่ติ๊ก null

          event_doc_ofo_type_id: watch('event_doc_ofo_type_id'), //ประเภท
          event_doc_ofo_gas_tranmiss_id: watch('event_doc_ofo_gas_tranmiss_id') ? parseInt(watch('event_doc_ofo_gas_tranmiss_id')) : null, //ระบบส่งก๊าซ
          event_doc_ofo_gas_tranmiss_other: watch('event_doc_ofo_gas_tranmiss_other') ? watch('event_doc_ofo_gas_tranmiss_other') : null, // event_doc_ofo_gas_tranmiss_other 4 ใส่ด้วย

          doc_7_input_ref_1_text: textAngIng1,
          doc_7_input_ref_2_text: textAngIng2,
          doc_7_template_history_id: watch('doc_7_template_history_id') ? parseInt(watch('doc_7_template_history_id')) : null, // doc_7_template_history_id

          // gas_shipper อันนี้มันจะมีเต็มที่ 5 ตัว
          gas_shipper: [...(extraGasShippers ?? [])],
          email_event_for_shipper: selectedEmailGroup,
          cc_email: emailGroup
        }
        setdataPDFItem({userDT: userDT, dataOpenDocument: dataOpenDocument, data: [{item: {...data, ...payload_tso_create}, data: data}], shipperData: shipperData, dataNomPointForDoc7: dataNomPointForDoc7})

        setDataSubmit(isSaveDraft ? {...payload_tso_create, event_doc_status_id: 1} : payload_tso_create)
        setModaConfirmSave(true)
      } else {
        let data_post_na: any = {}
        if (!isShipper) {
          // mode edit tso
          // const generate = dataOpenDocument?.event_doc_status_id == 6 ? true : false
          const extraLegacyBlocks = doc7ExtraFormRowsToLegacyInputs(getValues('doc7_extra_blocks') ?? [])
          const extraGasShippers = buildGasShipperRowsForTsoEdit({blocks: extraLegacyBlocks, generate: true})
          data_post_na = {
            ...(isSaveDraft ? {event_doc_status_id: 1} : {}),
            // "document_id": documentId, // เอาไว้ใช้เส้น POST event/ofo/doc5/edit/${id}
            generate: dataOpenDocument?.event_doc_status_id == 6 ? true : false, // true gen , false default
            id_runnumber: dataOpenDocument?.event_runnumber_ofo_id, // ใส่มาตอน edit version
            id_documents: dataOpenDocument?.id, // ตอนสร้าง null | ถ้าใส่ id_runnumber ใส่มาด้วย | ตอน edit version ส่งมาด้วย | (ถ้าตอน status generate ส่ง id มาด้วย )

            longdo_dict: data?.longdo_dict, //สำเนา
            event_date: dayjs(watch('event_date')).format('YYYY-MM-DD'), // วันที่ออกเอกสาร

            doc_7_input_date_time_of_the_incident: watch('doc_7_input_date_time_of_the_incident'), //วัน/เวลาที่เกิดเหตุ
            doc_7_input_detail_incident: watch('doc_7_input_detail_incident'), //รายละเอียดของเหตุการณ์ และผลกระทบต่อระบบส่งก๊าซ

            doc_7_input_time_event_start_date: watch('doc_7_input_time_event_start_date') ? watch('doc_7_input_time_event_start_date') : null, //วันที่เริ่มดำเนินการ เริ่ม วัน
            doc_7_input_time_event_start_time: watch('doc_7_input_time_event_start_time') ? dayjs(watch('doc_7_input_time_event_start_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ เริ่ม เวลา
            doc_7_input_time_event_end_date: watch('doc_7_input_time_event_end_date') ? watch('doc_7_input_time_event_end_date') : null, //วันที่เริ่มดำเนินการ ถึง วัน
            doc_7_input_time_event_end_time: watch('doc_7_input_time_event_end_time') ? dayjs(watch('doc_7_input_time_event_end_time')).format('HH:mm') : null, //วันที่เริ่มดำเนินการ ถึง เวลา
            doc_7_input_note: watch('doc_7_input_note'), //หมายเหตุ

            doc_7_input_ref_1_id: watch('doc_7_input_ref_1_id') ? 1 : null, // อ้างอิง อันแรก ติ้กใส่ 1 ไม่ติ๊ก null
            doc_7_input_ref_2_id: watch('doc_7_input_ref_2_id') ? 2 : null, // อ้างอิง อันแรก ติ้กใส่ 2 ไม่ติ๊ก null

            event_doc_ofo_type_id: watch('event_doc_ofo_type_id'), //ประเภท
            event_doc_ofo_gas_tranmiss_id: watch('event_doc_ofo_gas_tranmiss_id') ? parseInt(watch('event_doc_ofo_gas_tranmiss_id')) : null, //ระบบส่งก๊าซ
            event_doc_ofo_gas_tranmiss_other: watch('event_doc_ofo_gas_tranmiss_other') ? watch('event_doc_ofo_gas_tranmiss_other') : null, // event_doc_ofo_gas_tranmiss_other 4 ใส่ด้วย

            doc_7_input_ref_1_text: textAngIng1,
            doc_7_input_ref_2_text: textAngIng2,
            doc_7_template_history_id: watch('doc_7_template_history_id') ? parseInt(watch('doc_7_template_history_id')) : null, // doc_7_template_history_id

            gas_shipper: [...(extraGasShippers ?? [])],
            email_event_for_shipper: Array.from(new Set([...selectedEmailGroup, ...defaultEmailGrouId])),
            cc_email: Array.from(new Set([...emailGroup, ...defaultCcEmailRender]))
          }
        } else {
          // mode edit shipper
          data_post_na = {
            document_id: documentId, // เอาไว้ใช้เส้น PUT event/ofo/doc7/${id}
            event_doc_status_id: 5,
            event_date: dayjs(watch('event_date')).format('YYYY-MM-DD'), // วันที่ออกเอกสาร
            id_runnumber: dataOpenDocument?.event_runnumber_ofo_id,
            doc_7_input_note_shipper: watch('doc_7_input_note_shipper') || null
          }
        }
        console.log('data_post_na : ', data_post_na)
        setdataPDFItem({userDT: userDT, dataOpenDocument: dataOpenDocument, data: [{item: {...data, ...data_post_na}, data: data}], shipperData: shipperData, dataNomPointForDoc7: dataNomPointForDoc7})

        setDataSubmit(data_post_na)
        setModaConfirmSave(true)
      }
    }
  }

  // ############# EMAIL GROUP SELECT #############
  const [selectedEmailGroup, setSelectedEmailGroup] = useState<string[]>([])
  const [selectedEmailGroupRender, setSelectedEmailGroupRender] = useState<any[]>([])

  const handleSelectEmailGroup = (event: any) => {
    handletrickerEdit()
    const value = event.target.value

    if (value.includes('all')) {
      setSelectedEmailGroup(selectedEmailGroup.length === emailGroupForEventData.length ? [] : emailGroupForEventData.map((item: any) => item.id))
      setSelectedEmailGroupRender(selectedEmailGroup.length === emailGroupForEventData.length ? [] : emailGroupForEventData.map((item: any) => item))
    } else {
      setSelectedEmailGroup(value)
      const filter_shipper = emailGroupForEventData?.filter((item: any) => value.includes(item?.id))
      setSelectedEmailGroupRender(filter_shipper)
    }
  }

  const removeEmailGroup = (idToRemove: number) => {
    setSelectedEmailGroup((prevGroup: any) => prevGroup.filter((data: any, index: number) => data !== idToRemove))
    setSelectedEmailGroupRender((prevGroup: any) => prevGroup.filter((data: any, index: number) => data?.id !== idToRemove))
  }

  // ############# CC MAIL #############
  const [emailGroup, setEmailGroup] = useState<any>([])
  const [alertDupMail, setAlertDupMail] = useState<any>(false)
  const addEmailGroup = (data: any) => {
    handletrickerEdit()

    setEmailGroup((prev: any): any => [...prev, data])

    setValue('email', '')
    setValue('email_arr', [...emailGroup, data])
  }

  const removeEmail = (indexToRemove: number) => {
    setEmailGroup((prevGroup: any) => prevGroup.filter((_: any, index: number) => index !== indexToRemove))

    const currentEmails = watch('email_arr')
    const updatedEmails = currentEmails.filter((_: any, index: number) => index !== indexToRemove)
    setValue('email_arr', updatedEmails)
  }

  // #region สำหรับปุ่ม RESET
  const resetPermLod = () => {
    const commandList = getValues('doc7_extra_blocks')
    for (let i = 0; i <= commandList.length; i++) {
      const commandIndex = i + 1
      // clear เพิ่ม = 1, ลด = 2
      setValue(`doc_7_perm_lod_${commandIndex}`, null)

      // clear จุดส่งเข้า = 3, จุดส่งออก = 4
      setValue(`doc_7_jud_soong_kaw_ook_${commandIndex}`, null)

      setValue(`doc_7_area_${commandIndex}`, null)

      // clear ปริมาณก๊าซที่
      setValue(`doc_7_nom_point_${commandIndex}`, null)

      // clear คิดเป็นปริมาณ (MMSCFH)
      setValue(`doc_7_nom_value_${commandIndex}`, '') // จะเคลียร์ value ให้ numbericFormat ต้อง set string ไม่ใช่ undefined หรือ null

      // clear การสั่งการ
      setValue(`doc_7_gas_command_${commandIndex}`, null)

      // clear ข้อมูลเพิ่มเติม
      setValue(`doc_7_gas_more_${commandIndex}`, null)

      setValue(`shipper_id_${commandIndex}`, null)

      const base = `doc7_extra_blocks.${i}` as const
      setValue(`${base}.area` as any, null)
      setValue(`${base}.nom_point` as any, null)
      setValue(`${base}.ir` as any, null)
      setValue(`${base}.io` as any, null)
      setValue(`${base}.nom_value_mmscfh` as any, '')
      setValue(`${base}.gas_command` as any, null)
      setValue(`${base}.gas_more` as any, null)
      setValue(`${base}.shipper` as any, null)
      setValue(`${base}.defaultShipperIds` as any, null)
      setValue(`${base}.shipperIdValue` as any, null)
      setValue(`${base}.fileUrl` as any, null)
      setValue(`${base}.fileName` as any, null)
    }
    if (mode == 'create') {
      replaceDoc7Extra([emptyDoc7ExtraBlock()])
    } else {
      setDataChudTee()
    }
  }

  const handleCheckOne = (what?: any) => {
    handletrickerEdit()

    setValue('doc_7_input_ref_1_id', what === 1 ? true : null, {
      shouldDirty: true,
      shouldValidate: true
    })

    setValue('doc_7_input_ref_2_id', what === 2 ? true : null, {
      shouldDirty: true,
      shouldValidate: true
    })
  }

  const hasValue = (value: any) => {
    return value !== null && value !== undefined && value !== ''
  }

  const ref1 = watch('doc_7_input_ref_1_id')
  const ref2 = watch('doc_7_input_ref_2_id')

  // ถ้าข้อมูลเก่ามีทั้ง 1 และ 2 ให้เลือก 2 เป็นหลัก
  const selectedRef = hasValue(ref2) ? 2 : hasValue(ref1) ? 1 : null

  const [formOpen, setFormOpen] = useState(false)
  const [modeOneOrTwo, setModeOneOrTwo] = useState<any>('')
  const [textAngIng1, setTextAngIng1] = useState<any>('')
  const [textAngIng2, setTextAngIng2] = useState<any>('')

  const handleEditClick = (mode: any) => {
    switch (mode) {
      case 1:
        setModeOneOrTwo('1')
        break
      case 2:
        setModeOneOrTwo('2')
        break
    }

    setFormOpen(true)
  }

  // #region อัพเดทอ้างอิง
  const handleFormSubmit = async (data: any) => {
    const url = '/master/event/ofo/doc7/updateRef'

    const body_post = {
      id: parseInt(modeOneOrTwo), // 1 อ้างอิง 1, 2 อ้างอิง 2
      text: data?.detail
    }

    let res_edit = await putService(url, body_post) // edit ให้ใช้เส้น upload เหมือนกัน by bank
    const statusCodePut = res_edit?.response?.data?.statusCode ?? res_edit?.response?.data?.status ?? res_edit?.status ?? res_edit?.statusCode ?? res_edit?.code ?? res_edit?.response?.status
    const errorMsgPut = res_edit?.response?.data?.error ?? res_edit?.data?.error ?? res_edit?.response?.error ?? res_edit?.error

    if (statusCodePut === 400 || statusCodePut === 500) {
      setFormOpen(false)
    } else {
      switch (parseInt(modeOneOrTwo)) {
        case 1:
          setTextAngIng1(res_edit?.text)
          setValue('doc_7_input_ref_1_text', res_edit?.text)
          break
        case 2:
          setTextAngIng2(res_edit?.text)
          setValue('doc_7_input_ref_2_text', res_edit?.text)
          break
      }

      setFormOpen(false)
    }
  }

  //#region RENDER-SAVEBTN
  const handletrickerEdit = () => {
    if (!modeTemplate && trickerEdit == true && mode == 'edit') {
      settrickerEdit(false)
    }
  }

  const getAngIng = async () => {
    const res_ref_doc7: any = await getService(`/master/event/ofo/doc7/ref-master`)
    setDataRefDoc7(res_ref_doc7)
  }

  useEffect(() => {
    setDataRefDoc7(refDoc7)
    const text1 = (modeTemplate ? dataTemplate?.doc_7_input_ref_1_text : dataOpenDocument?.doc_7_input_ref_1_text) || refDoc7?.[0]?.text
    const text2 = (modeTemplate ? dataTemplate?.doc_7_input_ref_2_text : dataOpenDocument?.doc_7_input_ref_2_text) || refDoc7?.[1]?.text
    setTextAngIng1(text1)
    setValue('doc_7_input_ref_1_text', text1)
    setTextAngIng2(text2)
    setValue('doc_7_input_ref_2_text', text2)
  }, [refDoc7])

  useEffect(() => {
    if (!modeTemplate) {
      getAngIng()
    }
  }, [textAngIng1, textAngIng2])

  useEffect(() => {
    if (!modeTemplate && mode === 'create') {
      setValue('longdo_dict', `ส่วนบริหารสัญญาระบบท่อส่งก๊าซ (บส.กตต.)`)
    }
  }, [mode])

  return (
    <>
      <span className="text-[20px] text-[#58585A] font-semibold">{headerFormText}</span>
      <form onSubmit={handleSubmit(handleSaveConfirm)} className="bg-white w-full max-w">
        {modeTemplate ? (
          <div className="flex gap-4 pt-4">
            <div className="w-[350px]">
              <label htmlFor="template_name" className={labelClass}>
                <span className="text-red-500">*</span>
                Template Name
              </label>
              <input
                id="template_name"
                {...register('template_name', {
                  required: 'Template Name is required.',
                  validate: (value) => value?.trim()?.length > 0 || 'Template Name is required.'
                })}
                type="text"
                placeholder="Enter Template Name"
                readOnly={mode !== 'create'}
                className={`
                                                ${inputClass}
                                                ${errors.template_name && !watch('template_name')?.trim() ? '!border-red-500' : ''}
                                                ${mode !== 'create' ? '!bg-[#EFECEC]' : ''}
                                            `}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.toUpperCase()
                }}
              />
              {errors.template_name && <p className={textErrorClass}>{String(errors.template_name.message)}</p>}
            </div>
            <div className="w-[240px]">
              <label htmlFor="event_nember" className={labelClass}>
                ประเภท
              </label>

              <SelectFormProps
                id={'event_doc_ofo_type_id'}
                register={register('event_doc_ofo_type_id')}
                disabled={modeTemplate ? mode === 'view' : mode == 'edit' || mode == 'view' ? true : false}
                valueWatch={watch('event_doc_ofo_type_id') || ''}
                handleChange={(e) => {
                  setValue('event_doc_ofo_type_id', e?.target?.value ?? '')
                  clearErrors('event_doc_ofo_type_id')
                  if (errors?.event_doc_ofo_type_id) {
                    clearErrors('event_doc_ofo_type_id')
                  }
                }}
                errors={errors?.event_doc_ofo_type_id}
                errorsText={'Select Type'}
                options={ofoTypeData}
                optionsKey={'id'}
                optionsValue={'id'}
                optionsText={'name'}
                optionsResult={'name'}
                placeholder={'Select Type'}
                pathFilter={'name'}
              />
            </div>
          </div>
        ) : (
          <div className="flex gap-4 pt-4">
            {(mode === 'create' || (mode === 'edit' && modeDraft)) && (
              <div className="[&>section>label]:hidden [&>section_.MuiOutlinedInput-root]:!h-[44px] [&>section_.MuiOutlinedInput-root]:!min-h-[44px] [&>section_.MuiOutlinedInput-root]:!max-h-[44px] [&>section_svg.absolute]:!top-1/2 [&>section_svg.absolute]:!-translate-y-1/2">
                <label htmlFor="searchTemplate" className={labelClass}>
                  {`Template`}
                </label>
                <InputSearch
                  id="searchTemplate"
                  label=""
                  value={usedEventTemplateSelect}
                  type="select"
                  onChange={(e) => {
                    selectTemplate(e)
                  }}
                  placeholder="Select Doc."
                  options={(eventTemplateSelect || []).map((e: any) => ({value: String(e.id), label: String(e.template_name)}))}
                />
              </div>
            )}
            <div className="w-[240px]">
              <label htmlFor="event_nember" className={labelClass}>
                <span className="text-red-500">*</span>
                {`ประเภท`}
              </label>

              <SelectFormProps
                id={'event_doc_ofo_type_id'}
                register={register('event_doc_ofo_type_id', {required: true})}
                disabled={mode == 'edit' || mode == 'view' ? true : false}
                valueWatch={watch('event_doc_ofo_type_id') || ''}
                handleChange={(e) => {
                  setValue('event_doc_ofo_type_id', e?.target?.value ?? '')
                  clearErrors('event_doc_ofo_type_id')
                  if (errors?.event_doc_ofo_type_id) {
                    clearErrors('event_doc_ofo_type_id')
                  }
                }}
                errors={errors?.event_doc_ofo_type_id}
                errorsText={'Select Type'}
                options={ofoTypeData}
                optionsKey={'id'}
                optionsValue={'id'}
                optionsText={'name'}
                optionsResult={'name'}
                placeholder={'Select Type'}
                pathFilter={'name'}
              />
            </div>

            <div className="pb-2 w-[200px]">
              <label className={labelClass}>
                <span className="text-red-500">*</span>
                {`วันที่ออกเอกสาร`}
              </label>
              <DatePickaFormThai
                {...register('event_date', {required: 'เลือกวันที่'})}
                readOnly={mode == 'view' || isShipper}
                placeHolder="เลือกวันที่"
                mode={mode}
                valueShow={watch('event_date') ? dayjs(watch('event_date')).format('DD/MM/YYYY') : undefined}
                allowClear
                isError={errors.event_date && !watch('event_date') ? true : false}
                onChange={(e: any) => {
                  setValue('event_date', formatFormDate(e))
                  e == undefined && setValue('event_date', null, {shouldValidate: true, shouldDirty: true})
                  handletrickerEdit()
                }}
              />
              {errors.event_date && !watch('event_date') && <p className={`${textErrorClass}`}>{'เลือกวันที่'}</p>}
            </div>
          </div>
        )}

        {/* สำเนา */}
        <div className="flex flex-wrap flex-auto gap-4 pt-4">
          <div className="w-full">
            <label className={`${labelClass}`}>{`สำเนา`}</label>
            <TextField
              {...register('longdo_dict')}
              value={watch('longdo_dict') || ''}
              label=""
              multiline
              onChange={(e) => {
                if ((e?.target?.value?.length ?? 0) <= 255) {
                  setValue('longdo_dict', e?.target?.value ?? '')
                  handletrickerEdit()
                }
              }}
              placeholder="ระบุรายละเอียด"
              disabled={mode == 'view' || isShipper}
              rows={2}
              sx={textFieldSx}
              className={`${mode == 'view' && 'bg-[#EFECEC] rounded-[8px]'}`}
              InputProps={inputPropsTextField}
              fullWidth
            />
            <div className="flex justify-end text-sm text-[#B6B6B6] mt-1">
              <span className="text-[13px]">{watch('longdo_dict')?.length || 0} / 255</span>
            </div>
          </div>
        </div>

        {/* ระบบส่งก๊าซ */}
        <div className="flex flex-wrap flex-auto gap-4 pt-2 pb-2">
          <div className="w-full">
            <label className={`${labelClass}`}>{`ระบบส่งก๊าซ`}</label>

            <div className="gap-2 w-full h-[44px] flex items-center ">
              <label className="w-[180px] text-[#58585A]">
                <input type="radio" {...register('event_doc_ofo_gas_tranmiss_id', {required: false})} value="1" disabled={modeTemplate ? mode === 'view' : isReadOnly || isShipper} checked={watch('event_doc_ofo_gas_tranmiss_id') == 1} className="mr-1 accent-[#1473A1]" />
                {`Onshore East`}
              </label>

              <label className="w-[180px] text-[#58585A]">
                <input type="radio" {...register('event_doc_ofo_gas_tranmiss_id', {required: false})} value="2" disabled={modeTemplate ? mode === 'view' : isReadOnly || isShipper} checked={watch('event_doc_ofo_gas_tranmiss_id') == 2} className="mr-1 accent-[#1473A1]" />
                {`Onshore West`}
              </label>

              <label className="w-[250px] text-[#58585A]">
                <input type="radio" {...register('event_doc_ofo_gas_tranmiss_id', {required: false})} value="3" disabled={modeTemplate ? mode === 'view' : isReadOnly || isShipper} checked={watch('event_doc_ofo_gas_tranmiss_id') == 3} className="mr-1 accent-[#1473A1]" />
                {`Onshore East - West`}
              </label>

              <label className="w-full flex items-center gap-2 text-[#58585A] mr-8">
                <input type="radio" {...register('event_doc_ofo_gas_tranmiss_id', {required: false})} value="4" disabled={modeTemplate ? mode === 'view' : isReadOnly || isShipper} checked={watch('event_doc_ofo_gas_tranmiss_id') == 4} className="mr-1 accent-[#1473A1]" />
                {`Other`}

                {watch('event_doc_ofo_gas_tranmiss_id') == 4 && (
                  <input
                    type="text"
                    disabled={modeTemplate ? mode === 'view' : isReadOnly || isShipper}
                    {...register('event_doc_ofo_gas_tranmiss_other', {required: false})}
                    value={watch('event_doc_ofo_gas_tranmiss_other')}
                    onChange={(e) => setValue('event_doc_ofo_gas_tranmiss_other', e?.target?.value ?? '')}
                    className={`text-[14px] block md:w-full ps-5 focus:!ps-5 hover:!ps-5 pe-10 h-[34px] border-b-[1px] bg-white border-[#DFE4EA] outline-none bg-opacity-100 focus:border-[#00ADEF] ${errors.event_doc_ofo_gas_tranmiss_other && 'border-red-500'}`}
                  />
                )}
              </label>
            </div>
          </div>
        </div>

        {/* CHECKBOX อ้างอิง */}
          <div className="flex flex-wrap flex-auto gap-4 pt-2 pb-2">
            <div className="flex items-center gap-2">
              <input name="doc_7_input_ref_group" type="radio" checked={selectedRef === 1} disabled={mode == 'view' || isShipper} onChange={() => handleCheckOne(1)} className="form-radio w-5 h-5 flex-shrink-0 border rounded-[8px] accent-[#1473A1] focus:ring-[#1473A1]" />
              <div className="text-[#58585A] text-[14px] w-[95%]">{textAngIng1}</div>

              <div className="text-[#58585A] text-[14px] w-[5%]">
                {isLocked ? (
                  <></>
                ) : (
                  <ModeEditOutlinedIcon
                    onClick={() => {
                      handleEditClick(1)
                      setModeOneOrTwo('1')
                    }}
                    className={`border-[1px] rounded-[4px] ${mode === 'view' || isShipper ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                    style={{
                      fontSize: '18px',
                      width: '22px',
                      height: '22px',
                      color: '#1473A1',
                      borderColor: '#DFE4EA'
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap flex-auto gap-4 pt-2 pb-2">
            <div className="flex items-center gap-2">
              <input name="doc_7_input_ref_group" type="radio" checked={selectedRef === 2} disabled={mode == 'view' || isShipper} onChange={() => handleCheckOne(2)} className="form-radio w-5 h-5 flex-shrink-0 border rounded-[8px] accent-[#1473A1] focus:ring-[#1473A1]" />
              <div className="text-[#58585A] text-[14px] w-[95%]">{textAngIng2}</div>
              <div className="text-[#58585A] text-[14px] w-[5%]">
                {isLocked ? (
                  <></>
                ) : (
                  <ModeEditOutlinedIcon
                    onClick={() => {
                      handleEditClick(2)
                      setModeOneOrTwo('2')
                    }}
                    className={`border-[1px] rounded-[4px] ${mode === 'view' || isShipper ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                    style={{
                      fontSize: '18px',
                      width: '22px',
                      height: '22px',
                      color: '#1473A1',
                      borderColor: '#DFE4EA'
                    }}
                  />
                )}
              </div>
            </div>
          </div>

        {/* วัน/เวลา ที่เกิดเหตุการณ์ */}
        <div className="flex flex-wrap flex-auto gap-4 pt-4">
          <div className="w-full">
            <label className={`${labelClass}`}>{`วัน/เวลา ที่เกิดเหตุการณ์`}</label>
            <TextField
              {...register('doc_7_input_date_time_of_the_incident')}
              value={watch('doc_7_input_date_time_of_the_incident') || ''}
              label=""
              multiline
              onChange={(e) => {
                if ((e?.target?.value?.length ?? 0) <= 255) {
                  setValue('doc_7_input_date_time_of_the_incident', e?.target?.value ?? '')
                  handletrickerEdit()
                }
              }}
              placeholder="ระบุรายละเอียด"
              disabled={mode == 'view' || isShipper}
              rows={2}
              sx={textFieldSx}
              className={`${mode == 'view' && 'bg-[#EFECEC] rounded-[8px]'}`}
              InputProps={inputPropsTextField}
              fullWidth
            />
            <div className="flex justify-end text-sm text-[#B6B6B6] mt-1">
              <span className="text-[13px]">{watch('doc_7_input_date_time_of_the_incident')?.length || 0} / 255</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap flex-auto gap-4 pt-4">
          <div className="w-full">
            <label className={`${labelClass}`}>
              {!modeTemplate && <span className="text-red-500">*</span>}
              รายละเอียดเหตุการณ์ความไม่สมดุล หรือเหตุการณ์เพื่อควบคุมคุณภาพก๊าซที่ต้องสั่งการอย่างจำเป็นเร่งด่วนเพื่อปกป้องหรือระงับความเสียหายหรืออันตรายที่อาจเกิดขึ้นกับระบบส่งก๊าซ และรายละเอียดการสั่งการ
            </label>
            <TextField
              {...register('doc_7_input_detail_incident', {required: !modeTemplate})}
              value={watch('doc_7_input_detail_incident') || ''}
              label=""
              multiline
              onChange={(e) => {
                clearErrors('doc_7_input_detail_incident')
                if ((e?.target?.value?.length ?? 0) <= 255) {
                  setValue('doc_7_input_detail_incident', e?.target?.value ?? '')
                  handletrickerEdit()
                }
              }}
              placeholder="ระบุรายละเอียด"
              disabled={mode == 'view' || isShipper}
              rows={2}
              sx={{
                ...textFieldSx,
                '.MuiOutlinedInput-notchedOutline': {
                  borderColor: errors.doc_7_input_detail_incident && !watch('doc_7_input_detail_incident') ? '#FF0000' : '#DFE4EA'
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: errors.doc_7_input_detail_incident && !watch('doc_7_input_detail_incident') ? '#FF0000' : '#DFE4EA !important'
                }
              }}
              className={`${mode == 'view' && 'bg-[#EFECEC] rounded-[8px]'}`}
              InputProps={inputPropsTextField}
              fullWidth
            />

            <div className="flex justify-between text-sm text-[#B6B6B6] mt-1">
              <div>{errors.doc_7_input_detail_incident && <p className={`${textErrorClass} inline`}>{'ระบุรายละเอียด'}</p>}</div>
              <span className="text-[13px]">{watch('doc_7_input_detail_incident')?.length || 0} / 255</span>
            </div>
          </div>
        </div>

        {/* =================================== เพิ่ม/ ลดปริมาณก๊าซ  ======================================== */}
        { modeTemplate ?
          <FlowRateAdjustmentTemplateInput
            register={register('doc_7_value_template_string')}
            value={watch('doc_7_value_template_string') || ''}
            onChange={(value) => setValue('doc_7_value_template_string', value)}
            disabled={!!isReadOnly}
            title = {'การสั่งการ (สำหรับการ Generate Document 7)'}
          />
        : (
          <div className="flex flex-wrap items-center justify-between pt-4">
            <div className="py-2 text-[14px] font-semibold text-[#58585A]">{`เพิ่ม/ ลดปริมาณก๊าซ`}</div>

            {!isShipper && mode?.toLowerCase() != 'view' && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    let valueTemplateString = ''
                    if(dataOpenDocument?.doc_7_template_history){
                      valueTemplateString = dataOpenDocument.doc_7_template_history.template_data?.doc_7_value_template_string || ''
                    }
                    else if(usedEventTemplateSelect){
                      const template = eventTemplateSelect.find((item: any) => String(item.id) === usedEventTemplateSelect)
                      valueTemplateString = template?.template_data?.doc_7_value_template_string || ''
                    }
                    appendDoc7Extra(emptyDoc7ExtraBlock(valueTemplateString) as any)
                    if(valueTemplateString){
                        setValue(`doc7_extra_blocks.${doc7ExtraFields.length}.nom_value_mmscfh`, valueTemplateString)
                    }
                  }}
                  disabled={mode == 'view' || isShipper}
                  sx={{
                    width: '120px',
                    height: '43px',
                    minWidth: '120px',
                    borderRadius: '6px',
                    border: '1px solid #00ADEF',
                    backgroundColor: '#FFFFFF',
                    color: '#00ADEF',
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: '#00ADEF',
                      color: '#FFFFFF',
                      borderColor: '#008FCC'
                    }
                  }}
                  startIcon={<AddOutlinedIcon />}
                >
                  {`Add`}
                </Button>
                <Button
                  onClick={resetPermLod}
                  disabled={mode == 'view' || isShipper}
                  sx={{
                    width: '120px',
                    height: '43px',
                    minWidth: '120px',
                    borderRadius: '6px',
                    border: '1px solid #00ADEF',
                    backgroundColor: '#FFFFFF',
                    color: '#00ADEF',
                    textTransform: 'none', // ไม่ให้ uppercase อัตโนมัติ
                    '&:hover': {
                      backgroundColor: '#00ADEF',
                      color: '#FFFFFF',
                      borderColor: '#008FCC'
                    }
                  }}
                  startIcon={<ReplayRoundedIcon />}
                >
                  {`Reset`}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* =============== ชุด 1 ===============*/}
        {!modeTemplate && (
          <Doc7ExtraGasFieldArray
            flow="extras"
            fields={doc7ExtraFields as any}
            append={appendDoc7Extra as any}
            remove={removeDoc7Extra as any}
            register={register}
            watch={watch}
            getValues={getValues}
            setValue={setValue}
            errors={errors}
            clearErrors={clearErrors}
            dataNomPointForDoc7={dataNomPointForDoc7}
            mode={mode}
            modeOpenDocument={modeOpenDocument}
            isShipper={isShipper}
            userDT={userDT}
            selectboxClass={selectboxClass}
            selectSx={selectSx}
            inputClass={inputClass}
            labelClass={labelClass}
            onTouchEdit={handletrickerEdit}
            modeDraft={modeDraft}
          />
        )}

        {/* =================================== วันที่และเวลาดำเนินการ ======================================== */}
        <div className="flex flex-wrap items-center justify-between pt-4">
          <div className="py-2 text-[14px] font-semibold text-[#58585A]">{`วันที่และเวลาดำเนินการ`}</div>
        </div>

        <div className="flex flex-wrap items-center justify-between pt-4">
          {/* เริ่ม */}
          <div className="flex flex-nowrap items-center gap-4">
            <span className="text-[14px] font-semibold text-[#58585A]">{`เริ่ม : `}</span>
            <span className="text-[14px] font-light text-[#58585A]">{`วันที่`}</span>
            <span className="text-[14px] w-[240px] text-[#58585A]">
              <DatePickaFormThai
                {...register('doc_7_input_time_event_start_date', {required: false})}
                readOnly={mode == 'view' || isShipper}
                placeHolder="ระบุวันที่"
                mode={mode}
                valueShow={watch('doc_7_input_time_event_start_date') ? dayjs(watch('doc_7_input_time_event_start_date')).format('DD/MM/YYYY') : undefined}
                allowClear
                isError={!!errors.doc_7_input_time_event_start_date && !watch('doc_7_input_time_event_start_date')}
                onChange={(e: any) => {
                  handletrickerEdit()
                  setValue('doc_7_input_time_event_start_date', formatFormDate(e))
                  if (e == undefined) setValue('doc_7_input_time_event_start_date', null, {shouldValidate: true, shouldDirty: true})
                }}
              />
            </span>

            <span className="text-[14px] font-light text-[#58585A]">{`เวลา`}</span>
            <span className="text-[14px] w-[240px] text-[#58585A]">
              <TimePickaForm
                {...register('doc_7_input_time_event_start_time', {required: false})}
                readOnly={mode == 'view' || isShipper}
                placeHolder="ระบุเวลา"
                mode={mode}
                valueShow={watch('doc_7_input_time_event_start_time') || undefined}
                allowClear
                isError={!!errors.doc_7_input_time_event_start_time && !watch('doc_7_input_time_event_start_time')}
                onChange={(e: any) => {
                  handletrickerEdit()
                  setValue('doc_7_input_time_event_start_time', e)
                  if (e == undefined) setValue('doc_7_input_time_event_start_time', null, {shouldValidate: true, shouldDirty: true})
                }}
              />
            </span>
          </div>
        </div>

        {/* ถึง */}
        {/* {!modeTemplate && mode?.toLowerCase() != 'create' && (
          <div className="flex flex-wrap items-center justify-between pt-4">
            <div className="flex flex-nowrap items-center gap-4">
              <span className="text-[14px] font-semibold text-[#58585A]">{`ถึง : `}</span>
              <span className="text-[14px] font-light text-[#58585A]">{`วันที่`}</span>
              <span className="text-[14px] w-[240px] text-[#58585A]">
                <DatePickaFormThai
                  {...register('doc_7_input_time_event_end_date', {required: false})}
                  readOnly={mode == 'view' || isShipper}
                  placeHolder="ระบุวันที่"
                  mode={mode}
                  valueShow={watch('doc_7_input_time_event_end_date') ? dayjs(watch('doc_7_input_time_event_end_date')).format('DD/MM/YYYY') : undefined}
                  allowClear
                  isError={!!errors.doc_7_input_time_event_end_date && !watch('doc_7_input_time_event_end_date')}
                  onChange={(e: any) => {
                    handletrickerEdit()
                    setValue('doc_7_input_time_event_end_date', formatFormDate(e))
                    if (e == undefined) setValue('doc_7_input_time_event_end_date', null, {shouldValidate: true, shouldDirty: true})
                  }}
                />
              </span>

              <span className="text-[14px] font-light text-[#58585A]">{`เวลา`}</span>
              <span className="text-[14px] w-[240px] text-[#58585A]">
                <TimePickaForm
                  {...register('doc_7_input_time_event_end_time', {required: false})}
                  readOnly={mode == 'view' || isShipper}
                  placeHolder="ระบุเวลา"
                  mode={mode}
                  valueShow={watch('doc_7_input_time_event_end_time') || undefined}
                  allowClear
                  isError={!!errors.doc_7_input_time_event_end_time && !watch('doc_7_input_time_event_end_time')}
                  onChange={(e: any) => {
                    handletrickerEdit()
                    setValue('doc_7_input_time_event_end_time', e)
                    if (e == undefined) setValue('doc_7_input_time_event_end_time', null, {shouldValidate: true, shouldDirty: true})
                  }}
                />
              </span>
            </div>
          </div>
        )} */}

        {/* =================================== หมายเหตุ ======================================== */}
        <div className="grid grid-cols-2 gap-4 pt-4">
          {/* หมายเหตุ */}
          <div className="w-full col-span-2">
            <label className={`${labelClass}`}>{`หมายเหตุ`}</label>
            <TextField
              {...register('doc_7_input_note')}
              value={watch('doc_7_input_note') || ''}
              label=""
              multiline
              onChange={(e) => {
                if ((e?.target?.value?.length ?? 0) <= 500) {
                  setValue('doc_7_input_note', e?.target?.value ?? '')
                  handletrickerEdit()
                }
              }}
              placeholder="ระบุรายละเอียด"
              disabled={mode == 'view' || isShipper}
              rows={2}
              sx={textFieldSx}
              className={`${mode == 'view' && 'bg-[#EFECEC] rounded-[8px]'}`}
              InputProps={inputPropsTextField}
              fullWidth
            />
            <div className="flex justify-end text-sm text-[#B6B6B6] mt-1">
              <span className="text-[13px]">{watch('doc_7_input_note')?.length || 0} / 500</span>
            </div>
          </div>
        </div>

        {/* เลือก Email Group */}
        {!modeTemplate && !isShipper && (mode == 'create' || mode == 'edit') && (
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="w-full col-span-2">
              <div className="pb-2">
                <span className="text-[#464255] font-semibold pb-2 mb-2">Email Group</span>
              </div>
              <Select
                id="email_group"
                multiple
                IconComponent={(props) => <ExpandMoreIcon {...props} fontSize="medium" />}
                {...register('email_group', {required: false})}
                disabled={mode == 'view' ? true : false}
                value={selectedEmailGroup}
                onChange={handleSelectEmailGroup}
                className={`${selectboxClass} ${mode == 'view' && '!bg-[#EFECEC]'} ${errors.email_group && 'border-red-500'}`}
                sx={{
                  '.MuiOutlinedInput-notchedOutline': {borderColor: errors.email_group && selectedEmailGroup.length === 0 ? '#FF0000' : '#DFE4EA'},
                  '&:hover .MuiOutlinedInput-notchedOutline': {borderColor: '#d2d4d8'},
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {borderColor: '#d2d4d8'}
                }}
                displayEmpty
                renderValue={(selected) => {
                  if (selected.length === 0) {
                    return (
                      <Typography color="#9CA3AF" fontSize={14}>
                        Select Email Group
                      </Typography>
                    )
                  }
                  const email_group_data = emailGroupForEventData?.filter((item: any) => !defaultEmailGrouId?.includes(item.id))
                  return (
                    <span className={`pl-[10px] text-[14px]`}>
                      {email_group_data?.length == selectedEmailGroup?.length ? `Select All` : selected.map((id) => emailGroupForEventData?.filter((item: any) => !defaultEmailGrouId?.includes(item.id)).find((item: any) => item.id === id)?.name).join(', ')}
                    </span>
                  )
                }}
                MenuProps={{PaperProps: {style: {maxHeight: 48 * 4.5 + 8}}}}
              >
                <MenuItem value="all" sx={{fontSize: '14px', color: '#454255'}}>
                  <Checkbox checked={selectedEmailGroup.length === emailGroupForEventData.length && emailGroupForEventData.length > 0} />
                  <ListItemText primary="Select All" primaryTypographyProps={{sx: {fontWeight: 'bold', fontSize: '14px'}}} />
                </MenuItem>

                {emailGroupForEventData
                  ?.filter((item: any) => !defaultEmailGrouId?.includes(item.id)) // เอาอันที่มีอยู่แล้วออกจาก option
                  .sort((a: any, b: any) => (a?.name || '').localeCompare(b?.name || ''))
                  ?.map((item: any) => (
                    <MenuItem key={item.id} value={item.id} disabled={false}>
                      <Checkbox checked={selectedEmailGroup?.includes(item.id)} />
                      <ListItemText primary={item.name} />
                    </MenuItem>
                  ))}
              </Select>

              <div className="flex flex-wrap gap-2 pt-2 mt-2 w-full max-h-[120px] overflow-y-auto">
                {defaultEmailGroupRender?.map((item: any, index: number) => (
                  <div key={`default-${index}`} className="relative w-fit h-[40px] p-2 text-[13px] bg-[#F3F2F2] border border-[#DFE4EA] rounded-[6px] text-[#58585A] break-all">
                    {item?.name}
                  </div>
                ))}

                {selectedEmailGroupRender?.map((item: any, index: number) => (
                  <div key={index} className="relative w-fit h-[40px] p-2 text-[13px] bg-[#F3F2F2] border border-[#DFE4EA] rounded-[6px] text-[#58585A] break-all">
                    {item?.name}

                    <button type="button" className="absolute top-[-6px] right-[-4px] w-[15px] h-[15px] rounded-full bg-[#58585A] text-white flex justify-center items-center text-[8px]" onClick={() => removeEmailGroup(item?.id)}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* เลือก CC Email */}
        {!modeTemplate && !isShipper && (mode == 'create' || mode == 'edit') && (
          <div className="grid grid-cols-2 gap-4 pt-3">
            <div className="w-full col-span-2">
              <div className="pb-2">
                <span className="text-[#464255] font-semibold pb-2 mb-2">CC Email</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="email"
                  type="email"
                  value={watch('email')}
                  placeholder="Enter Email"
                  readOnly={mode == 'view' ? true : false}
                  onChange={(e) => {
                    onChange(e)
                    setAlertDupMail(false)
                  }}
                  {...restEmail}
                  className={`${inputClass} ${errors.email && 'border-red-500'} ${mode == 'view' && '!bg-[#EFECEC]'}`}
                />

                <AddOutlinedIcon
                  sx={{fontSize: 33, width: 44, height: 44}}
                  className={`text-[#ffffff] border rounded-md p-1 cursor-pointer ${mode == 'view' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(watch('email')) ? 'bg-[#58585A] border-gray-500' : 'bg-[#24AB6A] border-[#24AB6A]'}`}
                  onClick={() => {
                    const email: any = watch('email')
                    if (mode !== 'view' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      if (!emailGroup?.includes(email) && !defaultCcEmailRender?.includes(email)) {
                        setAlertDupMail(false)
                        addEmailGroup(email)
                      } else {
                        setAlertDupMail(true)
                      }
                    }
                  }}
                />
              </div>
              {alertDupMail && <p className={`${textErrorClass}`}>{'Email already exists'}</p>}

              <div className="flex flex-wrap gap-2 pt-2 mt-2 w-full max-h-[120px] overflow-y-auto">
                {(defaultCcEmailRender || [])?.map((item: any, index: number) => (
                  <div key={index} className="relative w-fit h-[40px] p-2 text-[13px] bg-[#FFFFFF] border border-[#DFE4EA] rounded-[6px] text-[#58585A] break-all">
                    {item}
                  </div>
                ))}

                {(emailGroup || [])?.map((item: any, index: number) => (
                  <div key={index} className="relative w-fit h-[40px] p-2 text-[13px] bg-[#FFFFFF] border border-[#DFE4EA] rounded-[6px] text-[#58585A] break-all">
                    {item}
                    <button type="button" className="absolute top-[-6px] right-[-4px] w-[15px] h-[15px] rounded-full bg-[#58585A] text-white flex justify-center items-center text-[8px]" onClick={() => removeEmail(index)}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ตาราง แสดงเฉพาะ TSO edit view */}
        {!modeTemplate && !isShipper && (mode == 'edit' || mode == 'view') && (
          <div className="pt-4">
            <TableDocument7 tableData={dataTable} dataOpenDocument={dataOpenDocument} />
          </div>
        )}

        {!modeTemplate && isShipper && (mode == 'edit' || mode == 'view') && (
          <div className="grid grid-cols-2 gap-4 pt-4">
            {/* หมายเหตุ */}
            <div className="w-full col-span-2">
              <label className={`${labelClass}`}>{`ส่วนของผู้ใช้บริการ/คู่สัญญาของผู้ใช้บริการ`}</label>
              <label className={`${labelClass}`}>{`หมายเหตุ`}</label>
              <TextField
                {...register('doc_7_input_note_shipper')}
                value={watch('doc_7_input_note_shipper') || ''}
                label=""
                multiline
                onChange={(e) => {
                  if ((e?.target?.value?.length ?? 0) <= 500) {
                    setValue('doc_7_input_note_shipper', e?.target?.value ?? '')
                    handletrickerEdit()
                  }
                }}
                placeholder="ระบุรายละเอียด"
                disabled={mode == 'view'}
                rows={2}
                sx={textFieldSx}
                className={`${mode == 'view' && 'bg-[#EFECEC] rounded-[8px]'}`}
                InputProps={inputPropsTextField}
                fullWidth
              />
              <div className="flex justify-end text-sm text-[#B6B6B6] mt-1">
                <span className="text-[13px]">{watch('doc_7_input_note_shipper')?.length || 0} / 500</span>
              </div>
            </div>
          </div>
        )}

        {(() => {
          const shouldHideButton = isShipper && (dataOpenDocument?.event_doc_status_id === 1 || dataOpenDocument?.event_doc_status_id === 5)
          const validateList = validateData()

          return (
            <div className="flex justify-end pt-8">
              {!modeTemplate && (mode === 'create' ? true : mode === 'edit' && modeDraft) && userPermission?.f_create && !shouldHideButton && (
                <button
                  type="submit"
                  name="save-draft"
                  className="mr-2 w-[167px] h-[44px] font-semibold bg-[#00ADEF] text-white py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={!(isShipper || mode === 'create') || (!isShipper && validateList.length > 0)}
                >
                  Save Draft
                </button>
              )}
              {mode !== 'view' && !shouldHideButton && (modeTemplate  ? true : mode !== 'create' && userPermission?.f_approved) && (
                <button
                  type="submit"
                  className="w-[167px] h-[44px] font-semibold bg-[#00ADEF] text-white py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={
                    modeTemplate
                      ? mode === 'view'
                      : !(
                          (isShipper || (mode === 'edit' && !trickerEdit) || mode === 'create') // Edit : ถ้าไม่มีข้อมูลอะไร update ให้ disable ปุ่ม save ไว้ https://app.clickup.com/t/86eupj5ug
                        ) ||
                        (!isShipper && validateList.length > 0)
                  }
                >
                  {modeTemplate ? 'Save Template' : modeDraft ? 'Submit' : isShipper ? 'Acknowledge' : 'Save'}
                </button>
              )}
            </div>
          )
        })()}
      </form>

      {/* Confirm Save */}
      <ModalConfirmSave
        customWidth={(dataPDFItem?.data?.[0]?.item?.gas_shipper || [])?.length > 0 ? 700 : 490}
        open={modaConfirmSave}
        handleClose={(e: any) => {
          setModaConfirmSave(false)
          if (e == 'submit') {
            setTimeout(async () => {
              await onSubmit(dataSubmit)
            }, 100)

            setTimeout(async () => {
              setIsOpenDocument(false) // สร้างแล้วปิดหน้า create doc
            }, 1000)
          }
        }}
        title={modeTemplate ? 'Save Template' : mode == 'create' ? 'Confirm Submission' : isShipper ? 'Confirm Acknowledge' : mode == 'edit' ? 'Confirm Save' : 'Confirm'}
        description={
          modeTemplate ? (
            <div className=" w-full">
              <div className="text-center">{`Do you want save template now ?`}</div>
            </div>
          ) : mode == 'create' ? (
            <div className=" w-full">
              {dataPDFItem && <PdfDoc7 data={dataPDFItem} />}
              <div className="text-center">{`Do you want to submit now ?`}</div>
            </div>
          ) : isShipper ? (
            <div className=" w-full">
              {dataPDFItem && <PdfDoc7 data={dataPDFItem} />}
              <div className="text-center">{`Do you want to Acknowledge now ?`}</div>
            </div>
          ) : (
            mode == 'edit' && (
              <div className=" w-full">
                {dataPDFItem && <PdfDoc7 data={dataPDFItem} />}
                <div className="text-center">{`Do you want to save the changes ?`}</div>
              </div>
            )
          )
        }
        menuMode="confirm-save"
        btnmode="split"
        btnsplit1={modeTemplate ? 'Save' : mode == 'create' ? 'Submit' : mode == 'edit' ? 'Save' : 'Acknowledge'}
        btnsplit2="Cancel"
        stat="none"
      />

        <ModalAction
          mode={'edit'}
          data={dataRefDoc7}
          open={formOpen}
          editOneOrTwo={modeOneOrTwo}
          dataTable={{}}
          onClose={() => {
            setFormOpen(false)
          }}
          onSubmit={handleFormSubmit}
        />
    </>
  )
}

export default FormDocument7
