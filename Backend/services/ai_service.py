import random
import os
from flask import current_app


class AIService:
    """Service for AI-powered photo analysis and search using Groq"""
    
    def __init__(self):
        self.groq_client = None
        self._initialize_groq()
    
    def _initialize_groq(self):
        """Initialize Groq client if API key is available"""
        try:
            groq_api_key = os.getenv('GROQ_API_KEY') or (
                current_app.config.get('GROQ_API_KEY') if current_app else None
            )
            
            if groq_api_key and groq_api_key != 'your-groq-api-key-here':
                from groq import Groq
                self.groq_client = Groq(api_key=groq_api_key)
                print("✅ Groq AI initialized successfully")
            else:
                print("⚠️  Groq API key not configured - using mock responses")
        except Exception as e:
            print(f"⚠️  Failed to initialize Groq: {e} - using mock responses")
            self.groq_client = None
    
    def search_photos(self, query, photos):
        """
        AI-powered natural language photo search
        Returns categorized results with relevance scores
        
        Args:
            query: Natural language search query
            photos: List of photo objects to search through
        
        Returns:
            dict with categories and AI insights
        """
        if self.groq_client:
            return self._groq_search(query, photos)
        else:
            return self._mock_search(query, photos)
    
    def _groq_search(self, query, photos):
        """Use Groq AI for intelligent photo search"""
        try:
            # Prepare photo metadata for AI analysis
            photo_descriptions = []
            for i, photo in enumerate(photos[:20]):  # Limit to first 20 for API efficiency
                desc = f"Photo {i+1}: "
                if photo.title:
                    desc += f"Title: {photo.title}, "
                if photo.ai_description:
                    desc += f"Description: {photo.ai_description}, "
                if photo.ai_tags:
                    desc += f"Tags: {', '.join(photo.ai_tags)}, "
                desc += f"Uploaded: {photo.upload_date.strftime('%Y-%m-%d') if photo.upload_date else 'Unknown'}"
                photo_descriptions.append(desc)
            
            # Create prompt for Groq
            prompt = f"""You are a photo search assistant. Analyze this search query and match it with relevant photos.

Search Query: "{query}"

Available Photos:
{chr(10).join(photo_descriptions)}

Task: Identify which photos best match the search query. Return a JSON response with:
1. "best_matches": array of photo numbers (1-indexed) that best match the query
2. "similar_matches": array of photo numbers that are somewhat related
3. "insights": array of 2-3 brief insights about the search results

Return ONLY valid JSON, no additional text."""

            # Call Groq API
            response = self.groq_client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a helpful photo search assistant. Always respond with valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                model="llama-3.3-70b-versatile",
                temperature=0.3,
                max_tokens=500
            )
            
            # Parse AI response
            import json
            ai_result = json.loads(response.choices[0].message.content)
            
            # Build categorized results
            results = {
                'query': query,
                'categories': [],
                'ai_insights': ai_result.get('insights', [])
            }
            
            # Best matches
            best_indices = [i-1 for i in ai_result.get('best_matches', []) if 0 < i <= len(photos)]
            if best_indices:
                results['categories'].append({
                    'name': 'Best Matches',
                    'photos': [
                        {**photos[i].to_dict(), 'relevance': 95 - (idx * 5)}
                        for idx, i in enumerate(best_indices[:4])
                    ]
                })
            
            # Similar matches
            similar_indices = [i-1 for i in ai_result.get('similar_matches', []) if 0 < i <= len(photos)]
            if similar_indices:
                results['categories'].append({
                    'name': 'Similar Photos',
                    'photos': [
                        {**photos[i].to_dict(), 'relevance': 80 - (idx * 5)}
                        for idx, i in enumerate(similar_indices[:4])
                    ]
                })
            
            return results
            
        except Exception as e:
            print(f"Groq search error: {e}")
            # Fallback to mock search
            return self._mock_search(query, photos)
    
    def _mock_search(self, query, photos):
        """Mock implementation with real text matching when Groq is not available"""
        query_lower = query.lower()
        results = {
            'query': query,
            'categories': [],
            'ai_insights': []
        }
        
        # Real logic for mock mode: Filter photos by title or description
        best_matches = []
        similar_matches = []
        
        for photo in photos:
            relevance = 0
            title = (photo.title or "").lower()
            original_name = (photo.original_filename or "").lower()
            ai_desc = (photo.ai_description or "").lower()
            ai_tags = [t.lower() for t in (photo.ai_tags or [])]
            
            # Weighted matching
            query_words = query_lower.split()
            
            # Check for exact matches first (highest weight)
            if query_lower == title or query_lower == original_name:
                relevance = 100
                best_matches.append((photo, relevance))
                continue
            
            # Check if query is contained in title/filename
            if query_lower in title or query_lower in original_name:
                relevance = 90
            
            # Check AI description and tags
            if query_lower in ai_desc:
                relevance = max(relevance, 85)
            
            tag_matches = sum(1 for t in ai_tags if query_lower in t)
            if tag_matches:
                relevance = max(relevance, 80 + min(tag_matches * 5, 15))
            
            # Partial word matches
            word_matches = sum(1 for word in query_words if word in title or word in ai_desc or any(word in t for t in ai_tags))
            if word_matches:
                score = 40 + (word_matches / len(query_words)) * 40
                relevance = max(relevance, int(score))

            if relevance >= 80:
                best_matches.append((photo, relevance))
            elif relevance >= 40:
                similar_matches.append((photo, relevance))

        # Build categories
        if best_matches:
            # Sort by relevance and original order
            best_matches.sort(key=lambda x: x[1], reverse=True)
            results['categories'].append({
                'name': 'Best Matches',
                'photos': [
                    {**p.to_dict(), 'relevance': r}
                    for p, r in best_matches[:8]
                ]
            })
            
        if similar_matches:
            similar_matches.sort(key=lambda x: x[1], reverse=True)
            results['categories'].append({
                'name': 'Similar Photos',
                'photos': [
                    {**p.to_dict(), 'relevance': r}
                    for p, r in similar_matches[:8]
                ]
            })

        # Mock AI insights based on results
        count = len(best_matches) + len(similar_matches)
        if count > 0:
            results['ai_insights'] = [
                f'Found {count} photos related to your search',
                'Matched titles and descriptions using keyword analysis',
                'Results are ranked by text relevance'
            ]
        else:
            results['ai_insights'] = [
                'No exact matches found',
                'Try searching for something else or describe the scene',
                'Note: Limited search mode active'
            ]
        
        return results
    
    def analyze_photo(self, photo_path):
        """
        Analyze photo and extract metadata
        Returns AI-generated tags, description, and detected objects
        """
        # MOCK IMPLEMENTATION
        # In production, use Groq or actual image recognition API
        
        mock_tags = ['outdoor', 'nature', 'landscape', 'sky', 'trees']
        mock_description = 'A beautiful outdoor scene with natural elements'
        mock_objects = [
            {'name': 'tree', 'confidence': 0.95},
            {'name': 'sky', 'confidence': 0.92},
            {'name': 'grass', 'confidence': 0.88}
        ]
        
        return {
            'tags': random.sample(mock_tags, 3),
            'description': mock_description,
            'objects': mock_objects
        }
    
    def generate_smart_album_criteria(self, album_type):
        """
        Generate criteria for smart albums based on type
        """
        criteria_templates = {
            'recent': {'days': 30},
            'favorites': {'min_rating': 4},
            'people': {'has_faces': True},
            'landscapes': {'tags': ['landscape', 'nature', 'outdoor']},
            'events': {'cluster_by': 'date_location'}
        }
        
        return criteria_templates.get(album_type, {})
