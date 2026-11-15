import argparse
import time
from pathlib import Path

import numpy as np
import pandas as pd
import requests

URL = "https://power.larc.nasa.gov/api/temporal/monthly/point"


def fetch(lat, lon, params, start, end, community="AG") -> pd.DataFrame:
    q = {
        "parameters": ",".join(params),
        "community": community,
        "latitude": lat,
        "longitude": lon,
        "start": start,
        "end": end,
        "format": "JSON",
    }
    r = requests.get(URL, params=q, timeout=180)
    r.raise_for_status()
    data = r.json()["properties"]["parameter"]

    rows = []
    for p, series in data.items():
        for k, v in series.items():  # claves "YYYYMM"; "YYYY13" = total/promedio anual
            if k[4:] == "13":
                continue
            rows.append((pd.Timestamp(year=int(k[:4]), month=int(k[4:]), day=1), p, v))
    df = pd.DataFrame(rows, columns=["date", "parameter", "value"])
    df["value"] = df["value"].replace(-999, np.nan)
    return df.sort_values(["parameter", "date"]).reset_index(drop=True)


def parse_point(s: str):
    name, coords = s.split(":")
    lat, lon = (float(x) for x in coords.split(","))
    return name, lat, lon


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--points", nargs="+", required=True, help='"Nombre:lat,lon"')
    ap.add_argument("--params", nargs="+", default=["T2M", "PRECTOTCORR"])
    ap.add_argument("--start", type=int, default=1981)
    ap.add_argument("--end", type=int, default=2025)
    ap.add_argument("--out", default="data/power")
    a = ap.parse_args()

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for spec in a.points:
        name, lat, lon = parse_point(spec)
        df = fetch(lat, lon, a.params, a.start, a.end)
        df.insert(0, "site", name)
        path = out / f"{name}.csv"
        df.to_csv(path, index=False)
        print(f"{name}: {len(df)} filas -> {path}")
        time.sleep(1)  # cortesía con la API


if __name__ == "__main__":
    main()
