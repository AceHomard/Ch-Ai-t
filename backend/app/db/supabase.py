"""
Supabase client initialization and configuration.

This module provides the singleton Supabase client instance configured with
credentials from application settings.
"""

from supabase import create_client, Client
from app.core.config import settings

supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
