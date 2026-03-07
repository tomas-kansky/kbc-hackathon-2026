from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GEMINI_API_KEY: str = ""
    MONGODB_URL: str = "mongodb://mongodb:27017"

    class Config:
        env_file = "../.env"

settings = Settings()
