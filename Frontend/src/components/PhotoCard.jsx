import React from 'react';

const PhotoCard = ({ photo }) => {
    return (
        <div className="group relative rounded-xl overflow-hidden bg-gray-100 aspect-square cursor-pointer">
            {photo?.url ? (
                <img
                    src={photo.url}
                    alt={photo.alt || "Photo"}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white text-sm font-medium truncate">{photo?.title || "Untitled"}</p>
                    <p className="text-white/80 text-xs">{photo?.date}</p>
                </div>
            </div>
        </div>
    );
};

export default PhotoCard;
