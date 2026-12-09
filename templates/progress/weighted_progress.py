"""Shared MD Softwares progress contract: weights are scope data, never hard-coded totals."""
GATES={"scope","browser","windows","approval","packaging","review"}

def reconcile_features(candidate):
    """Only explicitly mapped, fully passing acceptance checks can auto-complete a feature."""
    rows={m["id"]:m for m in candidate["milestones"]}
    for group in candidate["changes"].values():
        for feature in group:
            required=feature.get("verification")
            if not required:
                continue
            m=rows[feature["milestone"]]
            checks={c["id"]:c["status"] for c in m.get("checks",[])}
            if not set(required)<=set(checks):
                raise ValueError("Unknown feature acceptance check")
            if all(checks[c]=="complete" for c in required):
                feature["status"]="complete"
            elif feature["status"]=="complete":
                feature["status"]="testing"
    for m in rows.values():
        if m["id"] in GATES:
            continue
        features=[f for group in candidate["changes"].values() for f in group if f.get("milestone")==m["id"]]
        checks=m.get("checks",[])
        # Stage reserve is credited only when all recorded stage checks and features pass.
        if features and checks and all(f["status"]=="complete" for f in features) and all(c["status"]=="complete" for c in checks):
            m["status"]="complete"
        elif m["status"]=="complete" and (any(f["status"]!="complete" for f in features) or any(c["status"]!="complete" for c in checks)):
            m["status"]="testing"
    return candidate

def validate_feature_checks(row, milestone_rows):
    ids=row.get("verification")
    if ids is None:
        return
    if not isinstance(ids,list) or not ids or len(ids)>40 or any(not isinstance(i,str) for i in ids) or len(set(ids))!=len(ids):
        raise ValueError("Invalid acceptance check list")
    allowed={c["id"] for m in milestone_rows if m["id"]==row.get("milestone") for c in m.get("checks",[])}
    if not set(ids)<=allowed:
        raise ValueError("Unknown feature acceptance check")
