

import os
import requests


def fetch_local_news(api_key):

    # --- NewsAPI code (commented out for migration) ---
    # API_URL = f"https://newsapi.org/v2/top-headlines?country=us&apiKey={api_key}"
    # print(f"Requesting: {API_URL}")
    # headers = {"User-Agent": "Mozilla/5.0"}
    # response = requests.get(API_URL, headers=headers)
    # if response.status_code == 200:
    #     data = response.json()
    #     print("Full API response:")
    #     print(data)
    #     print("Top Indian News Headlines:")
    #     for article in data.get("articles", []):
    #         print(f"- {article['title']}")
    # else:
    #     print(f"Failed to fetch news. Status code: {response.status_code}")

    # --- Mediastack code ---
    mediastack_key = os.getenv("MEDIASTACK_KEY")
    if not mediastack_key:
        print("Error: MEDIASTACK_KEY environment variable not set.")
        return
    API_URL = f"http://api.mediastack.com/v1/news?access_key={mediastack_key}&countries=in&languages=en&limit=10"
    print(f"Requesting: {API_URL}")
    response = requests.get(API_URL)
    if response.status_code == 200:
        data = response.json()
        print("Full API response:")
        print(data)
        print("Top Indian News Headlines (Mediastack):")
        for article in data.get("data", []):
            print(f"- {article['title']}")
    else:
        print(f"Failed to fetch news from Mediastack. Status code: {response.status_code}")

if __name__ == "__main__":
    # --- NewsAPI code (commented out for migration) ---
    # api_key = os.getenv("NEWSAPI_KEY")
    # if not api_key:
    #     print("Error: NEWSAPI_KEY environment variable not set.")
    # else:
    #     fetch_local_news(api_key)

    # --- Mediastack code ---
    mediastack_key = os.getenv("MEDIASTACK_KEY")
    if not mediastack_key:
        print("Error: MEDIASTACK_KEY environment variable not set.")
    else:
        fetch_local_news(mediastack_key)
