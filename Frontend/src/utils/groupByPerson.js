export const groupByPerson = (photos) => {
    if (!Array.isArray(photos)) return {};

    return photos.reduce((acc, photo) => {
        const person = photo.person || 'Unknown';
        if (!acc[person]) {
            acc[person] = [];
        }
        acc[person].push(photo);
        return acc;
    }, {});
};
