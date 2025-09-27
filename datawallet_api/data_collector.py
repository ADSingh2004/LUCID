import os
import requests
import sys

def fetch_weather():
    """Fetch current weather data for London from Open-Meteo."""
    API_URL = "https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true"
    try:
        response = requests.get(API_URL)
        response.raise_for_status()
        data = response.json()
        print("Current weather in London:")
        print(data["current_weather"])
    except requests.RequestException as e:
        print(f"Failed to fetch weather: {e}")

def fetch_news():
    """Fetch top Indian news headlines from Mediastack."""
    mediastack_key = os.getenv("MEDIASTACK_KEY")
    newsapi_key = os.getenv("NEWSAPI_KEY")
    if not newsapi_key:
        print("Error: NEWSAPI_KEY environment variable not set.")
        return
    if not mediastack_key:
        print("Error: MEDIASTACK_KEY environment variable not set.")
        return
    #API_URL = f"http://api.mediastack.com/v1/news?access_key={mediastack_key}&countries=in&languages=en&limit=10"
    API_URL = f"https://newsapi.org/v2/top-headlines?country=us&apiKey={newsapi_key}"
    try:
        response = requests.get(API_URL)
        response.raise_for_status()
        data = response.json()
        print("Top Indian News Headlines (Mediastack):")
        for article in data.get("data", []):
            print(f"- {article['title']}")
    except requests.RequestException as e:
        print(f"Failed to fetch news: {e}")

def main():
    if len(sys.argv) > 1:
        if sys.argv[1] == "weather":
            fetch_weather()
        elif sys.argv[1] == "news":
            fetch_news()
        else:
            print("Usage: python data_collector.py [weather|news]")
    else:
        # Fetch both if no argument
        fetch_weather()
        print("\n" + "="*50 + "\n")
        fetch_news()

if __name__ == "__main__":
    main()
