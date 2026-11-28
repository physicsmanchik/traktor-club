
import json
import urllib.request
from urllib.parse import urlencode
from pathlib import Path
from datetime import datetime, timezone

BASE = "https://khl.api.webcaster.pro/api/khl_mobile"

def get_data(endpoint):
    params = urlencode({
        "season": 2027,
        "stage": "regular",
        "locale": "ru"
    })
    url = f"{BASE}/{endpoint}?{params}"
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(request, timeout=40) as response:
        return json.loads(response.read().decode("utf-8"))

def main():
    matches = get_data("events_v2.json")
    players = get_data("players_v2.json")

    Path("data").mkdir(exist_ok=True)

    result = {
        "updated": datetime.now(timezone.utc).isoformat(),
        "matches": matches,
        "players": players
    }

    Path("data/khl.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print("Матчи и статистика игроков получены!")

if __name__ == "__main__":
    main()
