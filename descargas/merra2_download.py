import argparse

import earthaccess
import xarray as xr


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--short-name", default="M2TMNXSLV")
    ap.add_argument("--var", default="T2M")
    ap.add_argument("--bbox", required=True, help="oeste,sur,este,norte")
    ap.add_argument("--start", required=True, help="YYYY-MM")
    ap.add_argument("--end", required=True, help="YYYY-MM")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    w, s, e, n = (float(x) for x in a.bbox.split(","))
    earthaccess.login(persist=True)
    results = earthaccess.search_data(
        short_name=a.short_name,
        temporal=(f"{a.start}-01", f"{a.end}-28"),
        bounding_box=(w, s, e, n),
    )
    print(f"{len(results)} archivos encontrados")
    files = earthaccess.open(results)

    ds = xr.open_mfdataset(files, combine="by_coords", engine="h5netcdf",
                           data_vars=[a.var], coords="minimal", compat="override")
    sub = ds[a.var].sel(lon=slice(w, e), lat=slice(s, n))
    if a.var == "T2M":
        sub = (sub - 273.15).assign_attrs(units="degC")
    sub.load().to_netcdf(a.out)
    print(f"Guardado {a.out}: {dict(sub.sizes)}")


if __name__ == "__main__":
    main()
