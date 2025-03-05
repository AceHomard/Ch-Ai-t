from dotenv import load_dotenv
import os

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "../../.env"))


class settings:
    """
    This module handles environment configuration and provides centralized
    access to application settings loaded from environment variables.
    """
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    SECRET_KEY_JWT = os.getenv("SECRET_KEY", "secret")
    MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")
    MISTRAL_LOGIN = os.getenv("MISTRAL_LOGIN")
    MISTRAL_PASSWORD = os.getenv("MISTRAL_PASSWORD")


settings = settings()
