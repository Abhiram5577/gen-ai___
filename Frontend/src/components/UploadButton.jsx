import React from 'react';
import { Upload } from 'lucide-react';

const UploadButton = ({ onFilesSelected }) => {
    const fileInputRef = React.useRef(null);

    const handleClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (event) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            onFilesSelected(Array.from(files));
            // Reset input so the same file can be selected again
            event.target.value = '';
        }
    };

    return (
        <>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*"
                className="hidden"
            />
            <button
                onClick={handleClick}
                className="fixed bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 z-50 flex items-center gap-2 group"
            >
                <Upload className="w-6 h-6" />
                <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap font-medium">
                    Upload Photo
                </span>
            </button>
        </>
    );
};

export default UploadButton;
