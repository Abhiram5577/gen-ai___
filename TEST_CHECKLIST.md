# Quick Test Checklist

## Before Testing
- Ensure backend server is running (`python app.py` in Backend folder)
- Ensure frontend is running (`npm run dev` in Frontend folder)
- User is logged in

## Test Cases

### 1. AI Search ✅
- [ ] Navigate to "AI Search" page
- [ ] Type a search query (e.g., "Beach photos")
- [ ] Verify search executes without errors
- [ ] Verify results display with categories and relevance scores
- [ ] Click "Organize into Album" button
- [ ] Verify album is created with search results

### 2. Album Management ✅
- [ ] Navigate to "Albums" page
- [ ] Click "New Album" button
- [ ] Verify modal appears
- [ ] Enter album name and optional description
- [ ] Click "Create Album"
- [ ] Verify album is created and appears in list

### 3. Face Recognition & Navigation ✅
- [ ] Navigate to "People" page
- [ ] Verify people list displays with photo count
- [ ] Click on a person name/card
- [ ] Verify you navigate to Gallery filtered by that person
- [ ] Verify header shows "Photos of [PersonName]"
- [ ] Verify only photos containing that person are displayed

### 4. Storage Display ✅
- [ ] Check left sidebar storage indicator
- [ ] Verify it shows actual storage used (not hardcoded)
- [ ] Upload new photos
- [ ] Verify storage bar updates correctly
- [ ] Formula: (used_bytes) / (20 * 1024 * 1024 * 1024) GB

### 5. Settings ✅
- [ ] Navigate to "Settings" page
- [ ] Toggle "Appearance" theme (light/dark)
- [ ] Refresh page and verify theme preference is remembered
- [ ] Change "Default Model" dropdown
- [ ] Refresh page and verify selection is remembered
- [ ] Toggle "Auto-Processing" switch
- [ ] Toggle "Original Quality" switch
- [ ] Refresh page and verify all settings are persisted

## Troubleshooting

### If AI Search fails:
- Check browser console for errors
- Verify GROQ_API_KEY is set in backend config
- Check that photos exist in database

### If Album Creation fails:
- Verify user is authenticated
- Check network tab for API response
- Verify album appears in database

### If Face Navigation fails:
- Check that faces are detected in database
- Verify person_name matches in Face model
- Check URL encoding in browser address bar

### If Storage doesn't update:
- Verify file_size is stored when uploading photos
- Check photoService.getAll() returns photos with file_size field
- Clear browser cache and refresh

### If Settings don't persist:
- Check localStorage in browser DevTools
- Verify localStorage is enabled
- Check for any errors in console when toggling settings

## Key Code Locations

- AI Search Logic: `Frontend/src/pages/ChatSearch.jsx`
- Album Creation: `Frontend/src/pages/Albums.jsx` (Modal component)
- Face Navigation: `Frontend/src/pages/FaceManager.jsx` + `Frontend/src/routes/AppRoutes.jsx`
- Storage Calculation: `Frontend/src/components/Sidebar.jsx` (StorageInfo component)
- Settings Persistence: `Frontend/src/pages/Settings.jsx` (localStorage integration)

## Database Verification

```python
# Check if photos have file_size
from models import Photo
photos = Photo.query.all()
for p in photos:
    print(f"Photo {p.id}: {p.file_size} bytes")

# Check if faces exist
from models import Face
faces = Face.query.all()
for f in faces:
    print(f"Face {f.id}: {f.person_name} in photo {f.photo_id}")

# Check albums
from models import Album
albums = Album.query.all()
for a in albums:
    print(f"Album {a.id}: {a.name} ({len(a.photos)} photos)")
```
