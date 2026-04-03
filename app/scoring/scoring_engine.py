def compute_score(issues):

    score = 100

    weights = {
        "REENTRANCY": 30,
        "TX_ORIGIN_ATTACK": 25,
        "AST_EXTERNAL_CALL": 10,
        "MISSING_REQUIRE": 10,
        "ARITHMETIC_OVERFLOW": 10,
        "SELFDESTRUCT_RISK": 20,
        "AST_FOR_LOOP": 5
    }

    for issue in issues:
        score -= weights.get(issue["rule"], 5)

    if score < 0:
        score = 0

    return score


def classify_contract(score):
    if score >= 80:
        return "Secure"
    elif score >= 60:
        return "Moderate Risk"
    else:
        return "High Risk"