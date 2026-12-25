"use client";

import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import PriorityHighOutlinedIcon from '@mui/icons-material/PriorityHighOutlined';

const style = {
    position: 'absolute' as 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    p: 4,
    borderRadius: '10px',
};

interface InactivityModalProps {
    open: boolean;
    onClose: () => void;
}

const InactivityModal = ({ open, onClose }: InactivityModalProps) => {
    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style}>
                <div className="flex items-center justify-center pb-2">
                    <div className={`flex items-center justify-center w-12 h-12 bg-[#fff9cb] text-[#EED202]  rounded-full`}>
                        <PriorityHighOutlinedIcon />
                    </div>
                </div>
                <div className={`flex pb-2 justify-center text-[#EED202] text-2`}>
                    {`Session Expired`}
                </div>
                <div className="flex p-4 justify-center text-[#637381] text-ellipsis text-center">
                    {`Your session has expired due to inactivity. Please log in again to continue.`}
                </div>
                <div className='flex pt-4 justify-center'>
                    <button
                        type='button'
                        onClick={onClose}
                        className="w-[120px] h-[40px] bg-blue-500 text-white hover:bg-blue-600 rounded-md"
                    >
                        {`OK`}
                    </button>
                </div>
            </Box>
        </Modal>
    );
};

export default InactivityModal;
