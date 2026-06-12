// Import useState and useEffect for managing component state
import React, { useState, useEffect } from 'react';
// Import the photoService to interact with the backend API
import { photoService } from '../services/photoService'; // Corrected path

const PhotoCard = ({ photo }) => {
    // State for the new tag input field
    const [newTag, setNewTag] = useState('');
    // State to display current tags, initialized from photo.user_tags
    // Ensure photo.user_tags is an array, default to empty array if null/undefined
    const [displayTags, setDisplayTags] = useState(photo?.user_tags || []); // Initialize with photo.user_tags

    // Effect to update displayTags when the photo prop's user_tags change
    // This ensures the component reflects external changes to the photo's tags
    useEffect(() => {
        setDisplayTags(photo?.user_tags || []);
    }, [photo?.user_tags]); // Dependency array: re-run when photo.user_tags changes

    // Handler for changes in the tag input field
    const handleTagInputChange = (e) => {
        setNewTag(e.target.value);
    };

    // Handler for adding a new tag when the button is clicked or Enter is pressed
    const handleAddTag = async () => {
        if (newTag.trim() === '') return; // Prevent adding empty tags

        // Create a new array of tags including the new one
        const tagsToAdd = newTag.trim();
        // Ensure we don't add duplicate tags
        const updatedTags = [...new Set([...displayTags, tagsToAdd])];

        try {
            // Call the backend API to update the photo's tags
            const response = await photoService.updatePhotoTags(photo.id, updatedTags); // Call API

            // Axios wraps the backend JSON response inside a '.data' property.
            const result = response.data || response;

            if (result.success) { // Check for success explicitly
                // If the API call is successful, update the local displayTags state
                // with the latest tags returned from the backend
                setDisplayTags(result.data.user_tags);
                setNewTag(''); // Clear the input field
                // "Close the input box" is implicitly handled by clearing the input
                // and the user moving their mouse away from the hover area.
            } else {
                // Log an error if the API call fails
                console.error('Failed to add tag:', result.message);
                // If the API call failed, the displayTags should remain as they were before the attempt.
                // TODO: Implement user-facing error feedback (e.g., a toast notification)
            }
        } catch (error) {
            // Catch and log any network or unexpected errors
            console.error('Error adding tag:', error);
            // TODO: Implement user-facing error feedback
        } // End try-catch
    };

    return (
        <div className="group relative rounded-xl overflow-hidden bg-gray-100 aspect-square cursor-pointer">
            {photo?.url ? (
                <img
                    src={photo.url}
                    alt={photo.alt || "Photo"} // Provide a default alt text
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"> {/* Add pointer-events-none to allow interaction with inner elements */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white text-sm font-medium truncate">{photo?.title || "Untitled"}</p>
                    <p className="text-white/80 text-xs">{photo?.date}</p>
                    {/* Display existing tags */}
                    {displayTags && displayTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {displayTags.map((tag, index) => (
                                <span key={index} className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Tagging UI - appears on hover, ensure it's interactive */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-black bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-2">
                <input
                    type="text"
                    value={newTag}
                    onChange={handleTagInputChange}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }} // Allow adding tag with Enter key
                    placeholder="Add a tag"
                    className="w-full p-2 rounded-md text-sm text-gray-900 pointer-events-auto" // Explicitly make input interactive
                />
                <button
                    onClick={handleAddTag}
                    className="w-full bg-blue-600 text-white py-2 rounded-md text-sm hover:bg-blue-700 transition-colors pointer-events-auto" // Explicitly make button interactive
                >
                    Add Tag
                </button>
            </div> {/* End Tagging UI */}
        </div>
    );
};

export default PhotoCard;
