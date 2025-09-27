import requests

# Example: Fetch current weather for London from Open-Meteo (no API key required)
API_URL = "https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true"

def fetch_weather():
    response = requests.get(API_URL)
    if response.status_code == 200:
        data = response.json()
        print("Current weather in London:")
        print(data["current_weather"])
    else:
        print(f"Failed to fetch data. Status code: {response.status_code}")

if __name__ == "__main__":
    fetch_weather()
