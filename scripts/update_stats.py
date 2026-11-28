
import json
import time
import urllib.request
from urllib.parse import urlencode
from pathlib import Path
from datetime import datetime, timezone

BASE = "https://khl.api.webcaster.pro/api/khl_mobile"

def get_data(endpoint, params):
    params["locale"] = "ru"
    url = f"{BASE}/{endpoint}?{urlencode(params)}"
    req = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(req, timeout=40) as response:
        return json.loads(response.read().decode("utf-8"))

def main():
    matches = []

    for page in range(1, 41):
        batch = get_data("events_v2.json", {
            "season": 2027,
            "stage": "regular",
            "page": page
        })

        if not isinstance(batch, list) or not batch:
            break

        matches.extend(batch)

        if len(batch) < 16:
            break

        time.sleep(1)

    team = get_data("team_v2.json", {
        "id": 28,
        "season": 2027,
        "stage": "regular"
    })

    traktor_matches = []

    for match in matches:
        event = match.get("event", match)

        team_a = event.get("team_a", {})
        team_b = event.get("team_b", {})

        if team_a.get("id") == 28 or team_b.get("id") == 28:
            traktor_matches.append(match)

    result = {
        "updated": datetime.now(timezone.utc).isoformat(),
        "matches": matches,
        "traktor_matches": traktor_matches,
        "team": team
    }

    Path("data").mkdir(exist_ok=True)

    Path("data/khl.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print("Всего матчей:", len(matches))
    print("Матчей Трактора:", len(traktor_matches))
    print("Данные команды загружены")

if __name__ == "__main__":
    main()
